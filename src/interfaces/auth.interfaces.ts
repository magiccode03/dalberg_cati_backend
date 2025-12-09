/**
 * Authentication Interfaces
 * Defines contracts for authentication and user management services
 */

import { AuthenticatedRequest } from '@/types';

// User-related interfaces
export interface IUser {
  id: number;
  uniqueId: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  portalSlug: string;
  roleId: number;
  mobile: string;
  agency?: number;
  group?: number;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  role?: IRole;
}

export interface IRole {
  id: number;
  name: string;
  displayName: string;
  description?: string;
  level: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IUserWithRole extends IUser {
  role: IRole;
}

// Authentication interfaces
export interface ILoginCredentials {
  uniqueId: string;
  password: string;
}

export interface IMobileLoginCredentials {
  uniqueId: string;
  mobile: string;
}

export interface ILoginResponse {
  accessToken: string;
  refreshToken: string;
  user: IUserWithRole;
}

export interface IRegisterUserData {
  uniqueId: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  portalSlug?: string;
  roleId: number;
  mobile: string;
  agency?: number;
  group?: number;
}

export interface IUpdateUserData {
  email?: string;
  firstName?: string;
  lastName?: string;
  portalSlug?: string;
  roleId?: number;
  mobile?: string;
  agency?: number;
  group?: number;
  isActive?: boolean;
}

export interface ICreateRoleData {
  name: string;
  displayName: string;
  description?: string;
  level: number;
  isActive?: boolean;
}

export interface IUpdateRoleData {
  name?: string;
  displayName?: string;
  description?: string;
  level?: number;
  isActive?: boolean;
}

// Service interfaces
export interface IAuthService {
  login(credentials: ILoginCredentials): Promise<ILoginResponse>;
  mobileLogin(credentials: IMobileLoginCredentials): Promise<ILoginResponse>;
  registerUser(userData: IRegisterUserData, createdBy: number): Promise<ILoginResponse>;
  refreshToken(refreshToken: string): Promise<ILoginResponse>;
  logout(userId: number): Promise<void>;
  getCurrentUser(userId: number): Promise<IUserWithRole>;
}

export interface IUserService {
  getAllUsers(filters: IUserFilters, pagination: IPagination): Promise<IPaginatedUsers>;
  getUserById(id: number): Promise<IUserWithRole>;
  createUser(userData: IRegisterUserData, createdBy: number): Promise<IUserWithRole>;
  updateUser(id: number, userData: IUpdateUserData): Promise<IUserWithRole>;
  deleteUser(id: number): Promise<void>;
}

export interface IRoleService {
  getAllRoles(filters?: IRoleFilters): Promise<IRole[]>;
  getRoleById(id: number): Promise<IRole>;
  createRole(roleData: ICreateRoleData): Promise<IRole>;
  updateRole(id: number, roleData: IUpdateRoleData): Promise<IRole>;
  deleteRole(id: number): Promise<void>;
}

// Filter and pagination interfaces
export interface IUserFilters {
  roleId?: number;
  isActive?: boolean;
  agency?: number;
  search?: string;
  group?: number;
}

export interface IRoleFilters {
  isActive?: boolean;
}

export interface IPagination {
  page: number;
  limit: number;
}

export interface IPaginatedUsers {
  users: IUserWithRole[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Repository interfaces
export interface IAuthRepository {
  findUserByUniqueId(uniqueId: string): Promise<IUserWithRole | null>;
  findUserById(id: number): Promise<IUserWithRole | null>;
  updateLastLogin(userId: number): Promise<void>;
  createUser(userData: IRegisterUserData, createdBy: number): Promise<IUserWithRole>;
}

export interface IUserRepository {
  findAll(filters: IUserFilters, pagination: IPagination): Promise<IPaginatedUsers>;
  findById(id: number): Promise<IUserWithRole | null>;
  findByEmail(email: string): Promise<IUserWithRole | null>;
  findByUniqueId(uniqueId: string): Promise<IUserWithRole | null>;
  create(userData: IRegisterUserData, createdBy: number): Promise<IUserWithRole>;
  update(id: number, userData: IUpdateUserData): Promise<IUserWithRole>;
  delete(id: number): Promise<void>;
  count(filters: IUserFilters): Promise<number>;
}

export interface IRoleRepository {
  findAll(filters?: IRoleFilters): Promise<IRole[]>;
  findById(id: number): Promise<IRole | null>;
  findByName(name: string): Promise<IRole | null>;
  create(roleData: ICreateRoleData): Promise<IRole>;
  update(id: number, roleData: IUpdateRoleData): Promise<IRole>;
  delete(id: number): Promise<void>;
  getUserCount(roleId: number): Promise<number>;
}

// JWT interfaces
export interface IJWTPayload {
  userId: string;
  uniqueId: string;
  email: string;
  role?: string;
  agency?: number | null;
  mobile?: string | null;
  firstName?: string;
  lastName?: string;
  portalSlug?: string;
  group?: number | null;
}

export interface IJWTService {
  generateToken(payload: IJWTPayload): string;
  generateRefreshToken(payload: Omit<IJWTPayload, 'role'>): string;
  verifyToken(token: string): IJWTPayload;
  verifyRefreshToken(token: string): Omit<IJWTPayload, 'role'>;
}
