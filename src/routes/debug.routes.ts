import { Router } from 'express';
import { executeAnalyticsQuery } from '@/database/analytics';

const router = Router();

/**
 * Debug endpoint to test database connection
 */
router.get('/test-db', async (req, res) => {
  try {
    console.log('Testing database connection...');
    
    // Simple query to test connection
    const result = await executeAnalyticsQuery('SELECT 1 as test', []);
    console.log('Database test result:', result);
    
    res.json({
      success: true,
      message: 'Database connection successful',
      data: result
    });
  } catch (error) {
    console.error('Database test error:', error);
    res.status(500).json({
      success: false,
      error: 'Database connection failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

/**
 * Debug endpoint to test interview table
 */
router.get('/test-interview', async (req, res) => {
  try {
    console.log('Testing interview table...');
    
    // Simple query to test interview table
    const result = await executeAnalyticsQuery('SELECT COUNT(*) as count FROM interview LIMIT 1', []);
    console.log('Interview table test result:', result);
    
    res.json({
      success: true,
      message: 'Interview table accessible',
      data: result
    });
  } catch (error) {
    console.error('Interview table test error:', error);
    res.status(500).json({
      success: false,
      error: 'Interview table not accessible',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;

