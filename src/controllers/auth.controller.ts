/**
 * Authentication Controller - Refactored with Enterprise Architecture
 * Handles user authentication, registration, and token management
 */

import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/types';
import { ResponseHelper } from '@/utils/response';
import { MessageHelper } from '@/constants/messages';
import { AuthService } from '@/services/auth.service';
import { getAuthService } from '@/container/service-container';
import { 
  LoginDto,
  MobileLoginDto,
  RegisterUserDto,
  RefreshTokenDto,
  LoginResponseDto
} from '@/dto/auth.dto';
import { validateBody } from '@/middleware/validation';

/**
 * Authentication Controller with proper enterprise architecture
 */
export class AuthController {
  private authService: AuthService;

  constructor(authService?: AuthService) {
    this.authService = authService || getAuthService();
  }

  /**
   * @swagger
   * /api/auth/login:
   *   post:
   *     summary: User login
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/LoginInput'
   *     responses:
   *       200:
   *         description: Login successful
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/LoginResponse'
   *       401:
   *         description: Invalid credentials
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       400:
   *         description: Validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.authService.login(req.body as LoginDto);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('AUTH', 'LOGIN_SUCCESS'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/auth/mobile-login:
   *   post:
   *     summary: User login with mobile number
   *     description: Authenticate user using unique ID and mobile number instead of password
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - uniqueId
   *               - mobile
   *             properties:
   *               uniqueId:
   *                 type: string
   *                 example: "USER001"
   *                 description: "User's unique identifier"
   *               mobile:
   *                 type: string
   *                 example: "+1234567890"
   *                 description: "User's mobile phone number"
   *     responses:
   *       200:
   *         description: Mobile login successful
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/LoginResponse'
   *       401:
   *         description: Invalid credentials
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       400:
   *         description: Validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public mobileLogin = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.authService.mobileLogin(req.body as MobileLoginDto);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('AUTH', 'LOGIN_SUCCESS'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/auth/register:
   *   post:
   *     summary: Register new user
   *     description: Register a new user (Super Admin, Portal Admin, or Admin role required)
   *     tags: [Authentication]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/RegisterUserInput'
   *     responses:
   *       201:
   *         description: User registered successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/LoginResponse'
   *       400:
   *         description: Validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       403:
   *         description: Super Admin, Portal Admin, or Admin role required
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       409:
   *         description: User already exists
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public registerUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      // Check if user has Super Admin or Portal Admin role
      const allowedRoles = ['super_admin', 'portal_admin', 'admin'];
      if (!req.user || !allowedRoles.includes(req.user.role?.name || '')) {
        return ResponseHelper.forbidden(res, MessageHelper.getError('AUTH', 'INSUFFICIENT_PERMISSIONS'));
      }

      const result = await this.authService.registerUser(
        req.body as RegisterUserDto, 
        req.user.id
      );
      
      return ResponseHelper.created(res, result, MessageHelper.getSuccess('USER', 'CREATE_SUCCESS'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/auth/refresh:
   *   post:
   *     summary: Refresh authentication token
   *     tags: [Authentication]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/RefreshTokenInput'
   *     responses:
   *       200:
   *         description: Token refreshed successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/LoginResponse'
   *       401:
   *         description: Invalid refresh token
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       400:
   *         description: Validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body as RefreshTokenDto;
      
      const result = await this.authService.refreshToken(refreshToken);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('AUTH', 'TOKEN_REFRESHED'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/auth/logout:
   *   post:
   *     summary: User logout
   *     tags: [Authentication]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Logout successful
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Success'
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public logout = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return ResponseHelper.unauthorized(res, MessageHelper.getError('AUTH', 'UNAUTHENTICATED'));
      }

      await this.authService.logout(req.user.id);
      
      return ResponseHelper.success(res, { message: 'Logged out successfully' }, MessageHelper.getSuccess('AUTH', 'LOGOUT_SUCCESS'));
    } catch (error) {
      next(error);
    }
  };

  /**
   * @swagger
   * /api/auth/me:
   *   get:
   *     summary: Get current user profile
   *     tags: [Authentication]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User profile retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 data:
   *                   $ref: '#/components/schemas/User'
   *                 message:
   *                   type: string
   *                 timestamp:
   *                   type: string
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  public getCurrentUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        return ResponseHelper.unauthorized(res, MessageHelper.getError('AUTH', 'UNAUTHENTICATED'));
      }

      const result = await this.authService.getCurrentUser(req.user.id);
      
      return ResponseHelper.success(res, result, MessageHelper.getSuccess('USER', 'PROFILE_RETRIEVED'));
    } catch (error) {
      next(error);
    }
  };
}

// Export singleton instance
export const authController = new AuthController();

// Export individual methods for backward compatibility
export const login = authController.login;
export const mobileLogin = authController.mobileLogin;
export const registerUser = authController.registerUser;
export const refreshToken = authController.refreshToken;
export const logout = authController.logout;
export const getCurrentUser = authController.getCurrentUser;
