/**
 * Authentication DTOs
 * Data Transfer Objects for authentication and user management with validation
 */

import 'reflect-metadata';
import { IsString, IsEmail, IsNotEmpty, IsOptional, IsNumber, IsBoolean, MinLength, MaxLength, IsPositive, IsInt } from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Authentication DTOs
export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Unique ID is required' })
  @MaxLength(50, { message: 'Unique ID too long' })
  uniqueId!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  password!: string;
}

export class MobileLoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Unique ID is required' })
  @MaxLength(50, { message: 'Unique ID too long' })
  uniqueId!: string;

  @IsString()
  @IsNotEmpty({ message: 'Mobile number is required' })
  @MinLength(1, { message: 'Mobile number is required' })
  @MaxLength(15, { message: 'Mobile number too long' })
  mobile!: string;
}

export class RegisterUserDto {
  @IsString()
  @IsNotEmpty({ message: 'Unique ID is required' })
  @MaxLength(50, { message: 'Unique ID too long' })
  uniqueId!: string;

  @IsEmail({}, { message: 'Invalid email format' })
  email!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password!: string;

  @IsString()
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(100, { message: 'First name too long' })
  firstName!: string;

  @IsString()
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(100, { message: 'Last name too long' })
  lastName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Portal slug too long' })
  portalSlug?: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Role ID must be a positive integer' })
  @Type(() => Number)
  roleId!: number;

  @IsString()
  @IsNotEmpty({ message: 'Mobile number is required' })
  @MaxLength(15, { message: 'Mobile number too long' })
  mobile!: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Agency ID must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  agency?: number;
}

export class RefreshTokenDto {
  @IsString()
  @IsNotEmpty({ message: 'Refresh token is required' })
  refreshToken!: string;
}

// User Management DTOs
export class UpdateUserDto {
  @IsEmail({}, { message: 'Invalid email format' })
  @IsOptional()
  email?: string;

  @IsString()
  @IsNotEmpty({ message: 'First name is required' })
  @MaxLength(100, { message: 'First name too long' })
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsNotEmpty({ message: 'Last name is required' })
  @MaxLength(100, { message: 'Last name too long' })
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Portal slug too long' })
  portalSlug?: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Role ID must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  roleId?: number;

  @IsString()
  @IsOptional()
  @MaxLength(15, { message: 'Mobile number too long' })
  mobile?: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Agency ID must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  agency?: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return value;
  })
  isActive?: boolean;
}

export class UserFiltersDto {
  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Role ID must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  roleId?: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return value;
  })
  isActive?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(100, { message: 'Search term too long' })
  search?: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Page must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  page?: number;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Limit must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  limit?: number;
}

// Role Management DTOs
export class CreateRoleDto {
  @IsString()
  @IsNotEmpty({ message: 'Role name is required' })
  @MaxLength(50, { message: 'Role name too long' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'Display name is required' })
  @MaxLength(100, { message: 'Display name too long' })
  displayName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Description too long' })
  description?: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Level must be a positive integer' })
  @Type(() => Number)
  level!: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return value;
  })
  isActive?: boolean;
}

export class UpdateRoleDto {
  @IsString()
  @IsNotEmpty({ message: 'Role name is required' })
  @MaxLength(50, { message: 'Role name too long' })
  @IsOptional()
  name?: string;

  @IsString()
  @IsNotEmpty({ message: 'Display name is required' })
  @MaxLength(100, { message: 'Display name too long' })
  @IsOptional()
  displayName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Description too long' })
  description?: string;

  @IsNumber()
  @IsInt()
  @IsPositive({ message: 'Level must be a positive integer' })
  @Type(() => Number)
  @IsOptional()
  level?: number;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return value;
  })
  isActive?: boolean;
}

export class RoleFiltersDto {
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value === 'true';
    }
    return value;
  })
  isActive?: boolean;
}

// Response DTOs
export class UserResponseDto {
  id!: number;
  uniqueId!: string;
  email!: string;
  firstName!: string;
  lastName!: string;
  portalSlug!: string;
  roleId!: number;
  mobile!: string;
  agency?: number;
  isActive!: boolean;
  lastLoginAt?: string;
  createdAt!: string;
  updatedAt!: string;
  roleName?: string;
  roleDisplayName?: string;
  roleLevel?: number;
  group?: number;
}

export class RoleResponseDto {
  id!: number;
  name!: string;
  displayName!: string;
  description?: string;
  level!: number;
  isActive!: boolean;
  createdAt!: string;
  updatedAt!: string;
  userCount?: number;
}

export class LoginResponseDto {
  token!: string;
  refreshToken!: string;
  user!: UserResponseDto;
}

export class PaginatedUsersResponseDto {
  users!: UserResponseDto[];
  pagination!: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
