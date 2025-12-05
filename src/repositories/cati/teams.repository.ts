import { BaseRepository } from '@/repositories/base.repository';
import { logger } from '@/utils/logger';
import { ICatiTeamsRepository, ICreateCatiTeam, IUpdateCatiTeam, ICatiTeam, IPagedCatiTeamList } from '@/interfaces/cati-teams.interface';
import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert, executeCatiUpdate } from '@/database/cati';

/**
 * CATI Teams Repository
 * Handles database operations for CATI teams (users in user table)
 *
 * USER TABLE SCHEMA (from user.repository.ts):
 * - id (PK, auto-increment)
 * - unique_id (string, required) — used as identifier/username
 * - email (string)
 * - password (string, hashed)
 * - first_name (string, name)
 * - last_name (string)
 * - portal_slug (string, unique identifier)
 * - role_id (int, FK to roles.id)
 * - mobile (string)
 * - agency (number, group/team)
 * - is_active (boolean)
 * - created_by (int)
 * - created_at (timestamp)
 * - updated_at (timestamp)
 *
 * NOTE: There is NO username column in the user table.
 * Use unique_id as the username/login identifier.
 *
 * Reference: user.repository.ts and dataquality/qc-team-registration.repository.ts
 */
export class CatiTeamsRepository extends BaseRepository implements ICatiTeamsRepository {
  /**
   * List teams with optional search and pagination
   */
  async list(search?: string, page: number = 1, limit: number = 50): Promise<IPagedCatiTeamList> {
    try {
      const offset = (page - 1) * limit;

      const where: string[] = [];
      const params: any[] = [];

      if (search) {
        // group is numeric in DB; cast to CHAR so LIKE works for searches
        where.push('(u.unique_id LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ? OR CAST(u.`group` AS CHAR) LIKE ?)');
        const s = `%${search}%`;
        params.push(s, s, s, s);
      }

      // Only include users that have a non-null group value
      where.push('u.`group` IS NOT NULL');

      const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

      const countRes = await this.executeQueryOne<{ total: number }>(
        `SELECT COUNT(*) as total FROM user u ${whereClause}`,
        params
      );

      const total = countRes?.total || 0;

      const rows = await this.executeQuery(
        `SELECT
           u.id,
           u.unique_id as username,
           u.email,
           u.first_name as name,
           u.last_name as lastName,
           u.portal_slug as portalSlug,
           u.role_id as roleId,
           u.\`group\` as \`group\`,
           u.is_active as isActive,
           u.created_at as createdAt,
           u.updated_at as updatedAt
         FROM user u
         ${whereClause}
         ORDER BY u.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      );

      // Collect group ids from result rows to query CATI DB for teleform_user counts
      const groupIds = Array.from(new Set(rows.map((r: any) => r.group).filter((g: any) => g !== null && g !== undefined)));
      let countsMap: Record<number, number> = {};

      if (groupIds.length > 0) {
        const placeholders = groupIds.map(() => '?').join(',');
        const countQuery = `SELECT telecalling_group_id, COUNT(*) as total FROM teleform_user WHERE telecalling_group_id IN (${placeholders}) AND status = 1 GROUP BY telecalling_group_id`;
        const counts = await executeCatiQuery<{ telecalling_group_id: number; total: number }>(countQuery, groupIds);
        countsMap = counts.reduce((acc, cur) => {
          acc[cur.telecalling_group_id] = cur.total;
          return acc;
        }, {} as Record<number, number>);
      }

      // Attach totalCallers to each row
      const rowsWithCounts = rows.map((r: any) => ({ ...r, totalCallers: countsMap[r.group] || 0 }));

      return {
        data: rowsWithCounts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit || 1),
        },
      };
    } catch (error) {
      this.logError('list', error, { search, page, limit });
      throw error;
    }
  }

  /**
   * Find team by ID
   */
  async findById(id: number): Promise<ICatiTeam | null> {
    try {
      return await this.executeQueryOne(
        `SELECT u.id, u.unique_id as username, u.email, u.first_name as name, u.last_name as lastName, u.portal_slug as portalSlug, u.role_id as roleId, u.\`group\` as \`group\`, u.is_active as isActive, u.created_at as createdAt, u.updated_at as updatedAt FROM user u WHERE u.id = ? LIMIT 1`,
        [id]
      );
    } catch (error) {
      this.logError('findById', error, { id });
      throw error;
    }
  }

  /**
   * Find team by unique_id (username) - check for duplicates before create
   * NOTE: The user table uses unique_id as the unique identifier (like username)
   */
  async findByUniqueId(uniqueId: string): Promise<{ id: number; unique_id: string; email: string } | null> {
    try {
      return await this.executeQueryOne(
        `SELECT id, unique_id, email FROM user WHERE unique_id = ? LIMIT 1`,
        [uniqueId]
      );
    } catch (error) {
      this.logError('findByUniqueId', error, { uniqueId });
      throw error;
    }
  }

  /**
   * Create new team (user)
   *
   * - Use executeInsert() which returns { insertId, affectedRows }
   * - unique_id serves as the "username"
   */
  async create(
    data: ICreateCatiTeam,
    createdBy: number
  ): Promise<ICatiTeam> {
    try {
      const uniqueId = data.username;
      // Generate unique email using username
      const email = `${data.username}@example.com`;
      let groupIdToUse: number | null = null;
      const groupName = data.name && `${data.name}`.trim().length ? data.name : uniqueId;
      try {
        const existingGroup = await executeCatiQueryOne<{ id: number; telecalling_group_name: string; status: number }>(
          'SELECT id, telecalling_group_name, status FROM telecalling_group WHERE telecalling_group_name = ? LIMIT 1',
          [groupName]
        );
        if (existingGroup && existingGroup.id) {
          groupIdToUse = existingGroup.id;
        } else {
          // Insert new telecalling_group with telecalling_group_name = groupName and status = is_active (default 1)
          const statusVal = data.is_active !== undefined && data.is_active !== null ? data.is_active : 1;
          const insertRes = await executeCatiInsert(
            'INSERT INTO telecalling_group (telecalling_group_name, status, created_at, updated_at) VALUES (?, ?, UNIX_TIMESTAMP(), UNIX_TIMESTAMP())',
            [groupName, statusVal]
          );
          groupIdToUse = insertRes.insertId;
        }
      } catch (err) {
        // Log but don't block user creation if CATI DB operation fails
        logger.error('Failed to ensure telecalling_group in CATI DB', { error: err, username: uniqueId, name: data.name });
        groupIdToUse = data.group !== undefined && data.group !== null ? data.group : null;
      }

      const result = await this.executeInsert(
        `INSERT INTO user (
          unique_id,
          email,
          password,
          first_name,
          last_name,
          portal_slug,
          role_id,
          is_active,
          created_by,
          created_at,
          updated_at,
          agency,
          \`group\`
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), NULL, ?)`,
        [
          uniqueId,
          email,
          data.password, // must be hashed by service
          data.name,
          data.name, // last_name — use first_name as fallback
          uniqueId, // portal_slug = unique_id
          data.role_id || 17, // role_id for CATI team (default to 17)
          data.is_active || 1, // default to active
          createdBy,
          groupIdToUse
        ]
      );

      if (!result || result.affectedRows === 0) {
        throw new Error('Failed to insert user row (affectedRows = 0)');
      }

      const newId = result.insertId;
      const created = await this.findById(newId);
      if (!created) {
        throw new Error('Failed to retrieve created user after insert');
      }
      // If we inserted telecalling_group earlier but user.group was not set to it (race), ensure user.group points to telecalling_group id
      try {
        if (groupIdToUse && (!created.group || created.group !== groupIdToUse)) {
          await this.executeUpdate('UPDATE user SET `group` = ?, updated_at = NOW() WHERE id = ?', [groupIdToUse, newId]);
        }
      } catch (err) {
        logger.error('Failed to sync user.group with telecalling_group id after create', { error: err, userId: newId, groupIdToUse });
      }
      return created;
    } catch (error) {
      this.logError('create', error, { data });
      throw error;
    }
  }

  /**
   * Update team
   *
   * - Build SET clause dynamically
   * - Use executeUpdate() which returns { affectedRows }
   * - Always update updated_at
   */
  async update(id: number, data: Partial<IUpdateCatiTeam>): Promise<ICatiTeam> {
    try {
      const fields: string[] = [];
      const params: any[] = [];

      if (data.name !== undefined) {
        fields.push('first_name = ?');
        params.push(data.name);
      }
      if (data.username !== undefined) {
        fields.push('unique_id = ?');
        params.push(data.username);
      }
      if (data.password !== undefined) {
        fields.push('password = ?');
        params.push(data.password); // must be hashed by service
      }
      if (data.role_id !== undefined) {
        fields.push('role_id = ?');
        params.push(data.role_id);
      }
      if (data.group !== undefined) {
        fields.push('`group` = ?');
        params.push(data.group);
      }
      if (data.is_active !== undefined) {
        fields.push('is_active = ?');
        params.push(data.is_active);
      }

      if (fields.length === 0) {
        throw new Error('No fields to update');
      }

      fields.push('updated_at = NOW()');
      params.push(id);

      const result = await this.executeUpdate(
        `UPDATE user SET ${fields.join(', ')} WHERE id = ?`,
        params
      );

      if (!result || result.affectedRows === 0) {
        throw new Error('No user found to update (affectedRows = 0)');
      }

      const updated = await this.findById(id);
      if (!updated) {
        throw new Error('Failed to retrieve updated user after update');
      }
      // for changes to telecalling_group in CATI table (e.g., name or is_active), sync changes
      try {
        const targetGroupId = data.group !== undefined && data.group !== null ? data.group : updated.group;
        if (targetGroupId) {
          if (data.name !== undefined) {
            await executeCatiUpdate('UPDATE telecalling_group SET telecalling_group_name = ?, updated_at = UNIX_TIMESTAMP() WHERE id = ?', [data.name, targetGroupId]);
          }
          if (data.is_active !== undefined) {
            await executeCatiUpdate('UPDATE telecalling_group SET status = ?, updated_at = UNIX_TIMESTAMP() WHERE id = ?', [data.is_active, targetGroupId]);
          }
        }
      } catch (err) {
        logger.error('Failed to sync telecalling_group on user update', { error: err, userId: id, data });
      }

      return updated;
    } catch (error) {
      this.logError('update', error, { id, data });
      throw error;
    }
  }
}

export default new CatiTeamsRepository();
