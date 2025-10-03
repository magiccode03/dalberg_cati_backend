import { z } from 'zod';

/**
 * User registration schema (for Super Admin to register users)
 */
export const registerSchema = z.object({
  uniqueId: z.string()
    .min(3, 'Unique ID must be at least 3 characters')
    .max(20, 'Unique ID must be at most 20 characters')
    .regex(/^[A-Za-z0-9]+$/, 'Unique ID can only contain alphanumeric characters'),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  firstName: z.string().min(1, 'First name is required').max(50),
  lastName: z.string().min(1, 'Last name is required').max(50),
  roleId: z.number().int().positive('Role ID must be a positive integer'),
  portalSlug: z.string().min(1, 'Portal slug is required').max(50),
  mobile: z.string()
    .min(1, 'Mobile number is required')
    .max(15, 'Mobile number too long')
    .regex(/^[0-9+\-\s()]+$/, 'Invalid mobile number format'),
  agency: z.number().int().positive('Agency ID must be a positive integer').optional(),
}).refine((data) => {
  // Agency is required for ppm, ppmt, dqmt, dqm, ss roles
  const rolesRequiringAgency = ['ppm', 'ppmt', 'dqmt', 'dqm', 'ss'];
  // Note: This validation will need to be enhanced to check against actual role names
  return true; // For now, always pass - will be enhanced with role checking
}, {
  message: 'Agency is required for PPM, PPMT, DQMT, DQM, and SS roles',
  path: ['agency']
});

/**
 * User login schema (using unique ID)
 */
export const loginSchema = z.object({
  uniqueId: z.string()
    .min(3, 'Unique ID must be at least 3 characters')
    .max(20, 'Unique ID must be at most 20 characters')
    .regex(/^[A-Za-z0-9]+$/, 'Unique ID can only contain alphanumeric characters'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * Password reset request schema (using unique ID)
 */
export const passwordResetRequestSchema = z.object({
  uniqueId: z.string()
    .min(3, 'Unique ID must be at least 3 characters')
    .max(20, 'Unique ID must be at most 20 characters')
    .regex(/^[A-Za-z0-9]+$/, 'Unique ID can only contain alphanumeric characters'),
});

/**
 * Password reset schema
 */
export const passwordResetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
});

/**
 * Change password schema
 */
export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
});

/**
 * Refresh token schema
 */
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

/**
 * User profile update schema
 */
export const updateProfileSchema = z.object({
  firstName: z.string().min(1).max(50).optional(),
  lastName: z.string().min(1).max(50).optional(),
  email: z.string().email().optional(),
});

/**
 * Type exports
 */
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PasswordResetRequestInput = z.infer<typeof passwordResetRequestSchema>;
export type PasswordResetInput = z.infer<typeof passwordResetSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
