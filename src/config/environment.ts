import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Environment configuration schema with validation
 */
const environmentSchema = z.object({
  // Server Configuration
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().min(1).max(65535).default(4001),
  HOST: z.string().default('0.0.0.0'),

  // Database Configuration
  MYSQL_HOST: z.string().min(1),
  MYSQL_PORT: z.coerce.number().min(1).max(65535).default(3306),
  MYSQL_DATABASE: z.string().min(1),
  MYSQL_USERNAME: z.string().min(1),
  MYSQL_PASSWORD: z.string().min(1),
  MYSQL_SSL: z.coerce.boolean().default(false),

  // Analytics Database Configuration
  ANALYTICS_DB_HOST: z.string().min(1),
  ANALYTICS_DB_PORT: z.coerce.number().min(1).max(65535).default(3306),
  ANALYTICS_DB_USERNAME: z.string().min(1),
  ANALYTICS_DB_PASSWORD: z.string().min(1),
  ANALYTICS_DB_DATABASE: z.string().min(1),
  ANALYTICS_DB_SSL: z.coerce.boolean().default(false),

  // CATI Database Configuration
  CATI_DB_HOST: z.string().min(1),
  CATI_DB_PORT: z.coerce.number().min(1).max(65535).default(3306),
  CATI_DB_USERNAME: z.string().min(1),
  CATI_DB_PASSWORD: z.string().min(1),
  CATI_DB_DATABASE: z.string().min(1),
  CATI_DB_SSL: z.coerce.boolean().default(false),

  // JWT Configuration
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('30d'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('30d'),

  // File Upload Configuration
  MAX_FILE_SIZE: z.coerce.number().default(10485760), // 10MB
  UPLOAD_PATH: z.string().default('./uploads'),
  ALLOWED_FILE_TYPES: z.string().default('image/jpeg,image/png,image/gif,application/pdf,text/csv'),

  // External API Configuration
  EXTERNAL_API_BASE_URL: z.string().url().optional(),
  EXTERNAL_API_KEY: z.string().optional(),

  // Sarv Click-to-Call Configuration
  SARV_CTC_BASE_URL: z.string().url(),
  SARV_CTC_USER_ID: z.string().min(1),
  SARV_CTC_TOKEN: z.string().min(1),

  // CORS Configuration
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  CORS_CREDENTIALS: z.coerce.boolean().default(true),

  // Logging Configuration
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FORMAT: z.enum(['combined', 'common', 'dev', 'short', 'tiny']).default('combined'),

  // Rate Limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),

  // Cache Configuration
  CACHE_TTL_SECONDS: z.coerce.number().min(1).default(900), // 15 minutes in seconds
});

/**
 * Validated environment configuration
 */
export type Environment = z.infer<typeof environmentSchema>;

/**
 * Parse and validate environment variables
 */
const parseEnvironment = (): Environment => {
  try {
    return environmentSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(
        (err) => `${err.path.join('.')}: ${err.message}`
      );
      throw new Error(
        `Environment validation failed:\n${errorMessages.join('\n')}`
      );
    }
    throw error;
  }
};

/**
 * Exported environment configuration
 */
export const env = parseEnvironment();

/**
 * Database connection configurations
 */
export const databaseConfig = {
  mysql: {
    host: env.MYSQL_HOST,
    port: env.MYSQL_PORT,
    database: env.MYSQL_DATABASE,
    username: env.MYSQL_USERNAME,
    password: env.MYSQL_PASSWORD,
    ssl: env.MYSQL_SSL,
  },
  analytics: {
    host: env.ANALYTICS_DB_HOST,
    port: env.ANALYTICS_DB_PORT,
    database: env.ANALYTICS_DB_DATABASE,
    username: env.ANALYTICS_DB_USERNAME,
    password: env.ANALYTICS_DB_PASSWORD,
    ssl: env.ANALYTICS_DB_SSL,
  },
  cati: {
    host: env.CATI_DB_HOST,
    port: env.CATI_DB_PORT,
    database: env.CATI_DB_DATABASE,
    username: env.CATI_DB_USERNAME,
    password: env.CATI_DB_PASSWORD,
    ssl: env.CATI_DB_SSL,
  },
} as const;

/**
 * External API configurations
 */
export const externalApiConfig = {
  sarvCtc: {
    baseUrl: env.SARV_CTC_BASE_URL,
    userId: env.SARV_CTC_USER_ID,
    token: env.SARV_CTC_TOKEN,
  },
} as const;

/**
 * JWT configuration
 */
export const jwtConfig = {
  secret: env.JWT_SECRET,
  expiresIn: env.JWT_EXPIRES_IN,
  refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
} as const;

/**
 * File upload configuration
 */
export const uploadConfig = {
  maxFileSize: env.MAX_FILE_SIZE,
  uploadPath: env.UPLOAD_PATH,
  allowedFileTypes: env.ALLOWED_FILE_TYPES.split(','),
} as const;

/**
 * CORS configuration
*/
export const corsConfig = {
  origin: env.CORS_ORIGIN,
  credentials: env.CORS_CREDENTIALS,
} as const;

/**
 * Rate limiting configuration
*/
export const rateLimitConfig = {
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
} as const;

/**
 * Cache configuration
 */
export const cacheConfig = {
  ttlSeconds: env.CACHE_TTL_SECONDS,
} as const;
