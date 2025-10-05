/**
 * Test Setup
 * Global test configuration and setup
 */

import 'reflect-metadata';

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key';
process.env.JWT_EXPIRY = '30d';
process.env.JWT_EXPIRES_IN = '30d';
process.env.JWT_REFRESH_EXPIRY = '7d';

// Global test timeout
jest.setTimeout(10000);
