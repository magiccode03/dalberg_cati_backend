/**
 * Database result types for type safety
 */

export interface UserDBResult {
  id: number;
  unique_id: string;
  email: string;
  first_name: string;
  last_name: string;
  password?: string;
  role?: string;
  role_id?: number;
  portal_slug?: string;
  mobile?: string | null;
  agency?: number | null;
  group?: number | null;
  phone?: string;
  avatar_url?: string;
  timezone?: string;
  language?: string;
  preferences?: any;
  last_login_at?: Date;
  password_changed_at?: Date;
  created_by?: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  // Role fields from JOIN
  role_name?: string;
  role_display_name?: string;
  role_level?: number;
}

export interface RoleDBResult {
  id: number;
  name: string;
  display_name: string;
  description?: string;
  level: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface InsertResult {
  insertId: number;
  affectedRows: number;
}

export interface CountResult {
  count: number;
}

export interface UserWithRoleDBResult extends UserDBResult {
  role_name?: string;
  role_display_name?: string;
  role_level?: number;
  portal_slug?: string;
  phone?: string;
  avatar_url?: string;
  timezone?: string;
  language?: string;
  preferences?: any;
  last_login_at?: Date;
  password_changed_at?: Date;
  created_by?: number;
}