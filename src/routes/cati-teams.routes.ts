import { Router } from 'express';
import { requireAuthMiddleware } from '@/middleware/auth';
import catiTeamsController from '@/controllers/cati-teams.controller';
import { validateQuery, validateBody } from '@/middleware/validation';
import { CatiTeamListQueryDto, CreateCatiTeamDto, UpdateCatiTeamDto } from '@/dto/cati-teams.dto';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateCatiTeamDto:
 *       type: object
 *       required:
 *         - name
 *         - username
 *         - password
 *       properties:
 *         name:
 *           type: string
 *         username:
 *           type: string
 *         password:
 *           type: string
 *         role_id:
 *           type: integer
 *         group:
 *           type: integer
 *         is_active:
 *           type: integer
 *     UpdateCatiTeamDto:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         username:
 *           type: string
 *         password:
 *           type: string
 *         role_id:
 *           type: integer
 *         group:
 *           type: integer
 *         is_active:
 *           type: integer
 *     CatiTeamResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         uniqueId:
 *           type: string
 *         email:
 *           type: string
 *         name:
 *           type: string
 *         username:
 *           type: string
 *         roleId:
 *           type: integer
 *         group:
 *           type: string
 *         isActive:
 *           type: boolean
 */

/**
 * @swagger
 * tags:
 *   name: CATI Teams
 *   description: Endpoints for managing CATI teams/users
 */

/**
 * @swagger
 * /api/cati/teams:
 *   get:
 *     summary: Get CATI teams list
 *     tags: [CATI Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Page size
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term
 *     responses:
 *       200:
 *         description: List retrieved
 */
router.get('/teams', requireAuthMiddleware, validateQuery(CatiTeamListQueryDto), catiTeamsController.listTeams);

/**
 * @swagger
 * /api/cati/create/teams/{id}:
 *   get:
 *     summary: Get CATI team by ID
 *     tags: [CATI Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Team retrieved
 */
router.get('/create/teams/:id', requireAuthMiddleware, catiTeamsController.getTeam);

/**
 * @swagger
 * /api/cati/create/teams:
 *   post:
 *     summary: Create CATI team
 *     tags: [CATI Teams]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCatiTeamDto'
 *     responses:
 *       201:
 *         description: Team created
 */
router.post('/create/teams', requireAuthMiddleware, validateBody(CreateCatiTeamDto), catiTeamsController.createTeam);

/**
 * @swagger
 * /api/cati/update/teams/{id}:
 *   put:
 *     summary: Update CATI team
 *     tags: [CATI Teams]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCatiTeamDto'
 *     responses:
 *       200:
 *         description: Team updated
 */
router.put('/update/teams/:id', requireAuthMiddleware, validateBody(UpdateCatiTeamDto), catiTeamsController.updateTeam);

export default router;
