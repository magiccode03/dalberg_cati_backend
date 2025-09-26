# Unit Testing Setup

This directory contains the testing infrastructure for the ConvergentView Portal Backend.

## Test Structure

- `setup.ts` - Global test configuration and setup
- `basic.test.ts` - Basic test examples to verify Jest configuration
- `README.md` - This documentation file

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- --testPathPattern="basic.test.ts"

# Run tests with coverage
npm test -- --coverage
```

## Test Configuration

The project uses Jest with TypeScript support:

- **Test Framework**: Jest
- **TypeScript Support**: ts-jest
- **Test Environment**: Node.js
- **Coverage Threshold**: 80% for branches, functions, lines, and statements

## Writing Tests

### Basic Test Structure

```typescript
describe('Service Name', () => {
  let service: ServiceName;
  
  beforeEach(() => {
    // Setup before each test
    service = new ServiceName();
  });

  describe('methodName', () => {
    it('should handle success case', async () => {
      // Arrange
      const input = 'test input';
      const expectedOutput = 'expected output';

      // Act
      const result = await service.methodName(input);

      // Assert
      expect(result).toBe(expectedOutput);
    });

    it('should handle error case', async () => {
      // Arrange
      const input = 'invalid input';

      // Act & Assert
      await expect(service.methodName(input)).rejects.toThrow('Error message');
    });
  });
});
```

### Mocking Dependencies

```typescript
// Mock external dependencies
jest.mock('@/database/mysql', () => ({
  executeQuery: jest.fn(),
  executeQueryOne: jest.fn(),
}));

// Mock services
jest.mock('../service-name', () => ({
  ServiceName: jest.fn().mockImplementation(() => ({
    methodName: jest.fn(),
  })),
}));
```

## Test Categories

### Unit Tests
- Test individual functions and methods
- Mock all external dependencies
- Focus on business logic validation

### Integration Tests
- Test interaction between components
- Use real database connections (test environment)
- Test API endpoints

### End-to-End Tests
- Test complete user workflows
- Use real services and databases
- Test UI interactions (if applicable)

## Best Practices

1. **Test Structure**: Follow Arrange-Act-Assert pattern
2. **Test Names**: Use descriptive names that explain the scenario
3. **Mocking**: Mock external dependencies, not the code under test
4. **Coverage**: Aim for meaningful coverage, not just high numbers
5. **Isolation**: Each test should be independent and not rely on other tests
6. **Cleanup**: Use `beforeEach` and `afterEach` for proper test isolation

## Current Status

The testing infrastructure is set up and basic tests are working. The complex service and repository tests were removed due to configuration complexity and type mismatches. Future work should focus on:

1. Fixing Jest configuration for path mapping
2. Creating proper mock interfaces that match the actual service interfaces
3. Implementing tests incrementally, starting with simpler components
4. Adding integration tests for critical workflows

## Troubleshooting

### Common Issues

1. **Module Resolution**: Ensure `moduleNameMapping` is correctly configured in `jest.config.js`
2. **Type Errors**: Make sure mock objects match the actual interface definitions
3. **Async Tests**: Use `async/await` or return promises in test functions
4. **Mock Cleanup**: Reset mocks between tests using `jest.clearAllMocks()`
