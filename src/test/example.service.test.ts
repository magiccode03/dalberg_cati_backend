/**
 * Example Service Test
 * Demonstrates how to test services in this project
 */

// Example service for demonstration
class ExampleService {
  async processData(input: string): Promise<string> {
    if (!input) {
      throw new Error('Input is required');
    }

    return `Processed: ${input}`;
  }

  async validateUser(userId: number): Promise<boolean> {
    if (userId <= 0) {
      return false;
    }

    return true;
  }

  calculateTotal(items: number[]): number {
    return items.reduce((sum, item) => sum + item, 0);
  }

  async fetchUserData(userId: string): Promise<{ id: string; name: string }> {
    // Simulate async operation
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ id: userId, name: `User ${userId}` });
      }, 10);
    });
  }
}

describe('ExampleService', () => {
  let service: ExampleService;

  beforeEach(() => {
    service = new ExampleService();
    jest.clearAllMocks();
  });

  describe('processData', () => {
    it('should process valid input successfully', async () => {
      // Arrange
      const input = 'test data';
      const expectedOutput = 'Processed: test data';

      // Act
      const result = await service.processData(input);

      // Assert
      expect(result).toBe(expectedOutput);
    });

    it('should throw error for empty input', async () => {
      // Arrange
      const input = '';

      // Act & Assert
      await expect(service.processData(input)).rejects.toThrow('Input is required');
    });

    it('should throw error for null input', async () => {
      // Arrange
      const input = null as any;

      // Act & Assert
      await expect(service.processData(input)).rejects.toThrow('Input is required');
    });

    it('should throw error for undefined input', async () => {
      // Arrange
      const input = undefined as any;

      // Act & Assert
      await expect(service.processData(input)).rejects.toThrow('Input is required');
    });
  });

  describe('validateUser', () => {
    it('should return true for valid user ID', async () => {
      // Arrange
      const userId = 123;

      // Act
      const result = await service.validateUser(userId);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false for invalid user ID (zero)', async () => {
      // Arrange
      const userId = 0;

      // Act
      const result = await service.validateUser(userId);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false for invalid user ID (negative)', async () => {
      // Arrange
      const userId = -1;

      // Act
      const result = await service.validateUser(userId);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('calculateTotal', () => {
    it('should calculate total of positive numbers', () => {
      // Arrange
      const items = [1, 2, 3, 4, 5];
      const expectedTotal = 15;

      // Act
      const result = service.calculateTotal(items);

      // Assert
      expect(result).toBe(expectedTotal);
    });

    it('should handle empty array', () => {
      // Arrange
      const items: number[] = [];
      const expectedTotal = 0;

      // Act
      const result = service.calculateTotal(items);

      // Assert
      expect(result).toBe(expectedTotal);
    });

    it('should handle negative numbers', () => {
      // Arrange
      const items = [-1, -2, 3, -4, 5];
      const expectedTotal = 1;

      // Act
      const result = service.calculateTotal(items);

      // Assert
      expect(result).toBe(expectedTotal);
    });

    it('should handle single number', () => {
      // Arrange
      const items = [42];
      const expectedTotal = 42;

      // Act
      const result = service.calculateTotal(items);

      // Assert
      expect(result).toBe(expectedTotal);
    });
  });

  describe('fetchUserData', () => {
    it('should fetch user data successfully', async () => {
      // Arrange
      const userId = '123';
      const expectedData = { id: '123', name: 'User 123' };

      // Act
      const result = await service.fetchUserData(userId);

      // Assert
      expect(result).toEqual(expectedData);
    });

    it('should handle different user IDs', async () => {
      // Arrange
      const userId = '456';
      const expectedData = { id: '456', name: 'User 456' };

      // Act
      const result = await service.fetchUserData(userId);

      // Assert
      expect(result).toEqual(expectedData);
    });

    it('should return data with correct structure', async () => {
      // Arrange
      const userId = '789';

      // Act
      const result = await service.fetchUserData(userId);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('name');
      expect(typeof result.id).toBe('string');
      expect(typeof result.name).toBe('string');
    });
  });
});
