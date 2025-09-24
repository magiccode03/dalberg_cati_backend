/**
 * GraphQL Error classes for Apollo Server v4+
 * These replace the deprecated apollo-server-express errors
 */

export class GraphQLError extends Error {
  public readonly extensions: Record<string, unknown>;

  constructor(
    message: string,
    extensions?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'GraphQLError';
    this.extensions = extensions || {};
  }
}

export class AuthenticationError extends GraphQLError {
  constructor(message: string = 'Authentication required') {
    super(message, { code: 'UNAUTHENTICATED' });
    this.name = 'AuthenticationError';
  }
}

export class ForbiddenError extends GraphQLError {
  constructor(message: string = 'Access forbidden') {
    super(message, { code: 'FORBIDDEN' });
    this.name = 'ForbiddenError';
  }
}

export class UserInputError extends GraphQLError {
  constructor(message: string, extensions?: Record<string, unknown>) {
    super(message, { code: 'BAD_USER_INPUT', ...extensions });
    this.name = 'UserInputError';
  }
}

export class ValidationError extends GraphQLError {
  constructor(message: string, extensions?: Record<string, unknown>) {
    super(message, { code: 'VALIDATION_ERROR', ...extensions });
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends GraphQLError {
  constructor(message: string = 'Resource not found') {
    super(message, { code: 'NOT_FOUND' });
    this.name = 'NotFoundError';
  }
}
