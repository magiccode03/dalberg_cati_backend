# Analytics APIs Documentation

## Overview
This document provides comprehensive documentation for all analytics APIs in the ConvergentView Portal Backend. These APIs provide data analytics capabilities for various roles, with specific APIs designed for different user types and dashboard requirements.

**Design Philosophy:** The analytics APIs are designed to be role-agnostic, meaning they can be used by any role (PMT, Admin, Super Admin) while maintaining clear documentation about their primary use cases and target audiences.

## Base URL
```
http://localhost:4001
```

## Authentication
All analytics APIs require authentication using JWT Bearer tokens:
```
Authorization: Bearer <your-jwt-token>
```

## Database Architecture
- **Main Database**: `convergentview_portal` (MySQL) - User management, roles, permissions
- **Analytics Database**: `fd_convergentview_bh_r2_poll202504` (MySQL) - Survey data, analytics

---

## 🎯 Role-Based API Access

### PMT (Project Management Team) - Level 1
**PRIMARY USED IN PMT DASHBOARD**
- Survey progress tracking
- Quality control monitoring
- Field operations management
- Geographic progress analysis

### Admin - Level 2
- User management analytics
- System performance metrics
- Cross-role data analysis
- Administrative reporting

### Super Admin - Level 3
- Full system analytics
- All role data access
- System-wide reporting
- Advanced analytics features

---

## 📊 PMT Analytics APIs

### Dashboard Overview
**Endpoint:** `GET /api/dashboard/overview`
**Role:** PMT (PRIMARY USED IN PMT DASHBOARD)
**Description:** Comprehensive survey dashboard statistics

**Key Metrics:**
- Survey timeline and dates
- Sample targets and achievements
- Interview progress and quality
- Field operations status

**Database Tables:** `survey_setting`, `interview`

### Status Breakdown
**Endpoint:** `GET /api/dashboard/status-breakdown`
**Role:** PMT (PRIMARY USED IN PMT DASHBOARD)
**Description:** Interview status and rejection analysis

**Key Metrics:**
- GPS check pending
- Quality control status
- Rejection reasons breakdown
- Data quality indicators

### Assembly Constituency Progress
**Endpoint:** `GET /api/dashboard/ac-progress`
**Role:** PMT (PRIMARY USED IN PMT DASHBOARD)
**Description:** Geographic progress by Assembly Constituency

**Key Metrics:**
- ACs yet to start
- ACs in progress
- ACs completed
- Sample distribution

### Polling Stations Progress
**Endpoint:** `GET /api/dashboard/polling-stations`
**Role:** PMT (PRIMARY USED IN PMT DASHBOARD)
**Description:** Polling station level progress tracking

**Key Metrics:**
- Total stations sampled
- Stations in progress
- Stations completed
- Coverage analysis

### Survey Dates
**Endpoint:** `GET /api/dashboard/survey-dates`
**Role:** PMT (PRIMARY USED IN PMT DASHBOARD)
**Description:** Survey timeline management

**Key Metrics:**
- Start and end dates
- Total survey duration
- Timeline calculations

### Sample Statistics
**Endpoint:** `GET /api/dashboard/sample-statistics`
**Role:** PMT (PRIMARY USED IN PMT DASHBOARD)
**Description:** Sample size tracking and balance

**Key Metrics:**
- Target sample size
- Interviews conducted
- Valid interviews
- Balance calculations

---

## 🔍 Data Sources and Queries

### Survey Setting Table
**Table:** `survey_setting`
**Purpose:** Survey configuration and targets

**Key Fields:**
- `survey_start_date`: Survey start date
- `survey_end_date`: Survey end date
- `ac_sample`: Sample size per Assembly Constituency

**Common Queries:**
```sql
-- Get survey dates
SELECT survey_start_date, survey_end_date FROM survey_setting LIMIT 1;

-- Get total sample target
SELECT SUM(ac_sample) AS total_sample FROM survey_setting;
```

### Interview Table
**Table:** `interview`
**Purpose:** Interview data and status tracking

**Key Fields:**
- `status`: Interview status (0=not started, 10=valid, 20=rejected, 30=GPS pending, 40=QC)
- `status_reason_reject`: Rejection reason codes
- `interviewer_id`: Interviewer identifier
- `district_code`, `ac_code`, `ps_code`: Geographic identifiers
- `mobile_no`: Contact information

**Status Codes:**
- `0`: Not started
- `10`: Valid interview
- `20`: Rejected
- `30`: GPS check pending
- `40`: Under quality control

**Rejection Reason Codes:**
- `21, 22`: Auto checks (short interviews, repeated numbers)
- `26, 27`: GPS check failures
- `31, 32, 33, 34, 35`: TBC (To Be Checked) reasons

**Common Queries:**
```sql
-- Total interviews conducted
SELECT COUNT(*) FROM interview WHERE status != 0;

-- Valid interviews
SELECT COUNT(*) FROM interview WHERE status = 10;

-- Rejected interviews
SELECT COUNT(*) FROM interview WHERE status = 20;

-- Active interviewers
SELECT COUNT(DISTINCT interviewer_id) FROM interview WHERE status = 10;
```

---

## 📈 Analytics Patterns

### Progress Tracking
**Pattern:** Calculate completion rates and progress indicators
**Use Case:** Monitor survey progress against targets

**Example Implementation:**
```typescript
// Calculate completion percentage
const completionRate = (validInterviews / targetSample) * 100;

// Determine progress status
const progressStatus = completionRate >= 100 ? 'completed' : 
                      completionRate >= 75 ? 'near_completion' : 
                      completionRate >= 50 ? 'in_progress' : 'just_started';
```

### Geographic Analysis
**Pattern:** Group data by geographic boundaries
**Use Case:** Track progress by region, constituency, or polling station

**Example Implementation:**
```typescript
// AC level progress
const acProgress = await executeAnalyticsQuery(`
  SELECT ac_code, COUNT(*) as interviews 
  FROM interview 
  WHERE status = 10 
  GROUP BY ac_code
`);

// Polling station level progress
const psProgress = await executeAnalyticsQuery(`
  SELECT CONCAT(district_code, '_', ac_code, '_', ps_code) as ps_key,
         COUNT(*) as interviews
  FROM interview 
  WHERE status = 10 
  GROUP BY ps_key
`);
```

### Quality Metrics
**Pattern:** Analyze data quality and rejection patterns
**Use Case:** Monitor interview quality and identify issues

**Example Implementation:**
```typescript
// Rejection analysis
const rejectionAnalysis = await executeAnalyticsQuery(`
  SELECT status_reason_reject, COUNT(*) as count
  FROM interview 
  WHERE status = 20 
  GROUP BY status_reason_reject
`);

// Quality indicators
const qualityMetrics = {
  rejectionRate: (rejections / totalInterviews) * 100,
  autoCheckFailures: autoCheckRejections,
  gpsFailures: gpsRejections,
  tbcIssues: tbcRejections
};
```

### Time-based Analysis
**Pattern:** Track progress over time
**Use Case:** Monitor daily progress and velocity

**Example Implementation:**
```typescript
// Daily progress
const dailyProgress = await executeAnalyticsQuery(`
  SELECT DATE(created_at) as date, COUNT(*) as interviews
  FROM interview 
  WHERE status = 10 
  GROUP BY DATE(created_at)
  ORDER BY date
`);

// Progress velocity
const velocity = dailyProgress.map((day, index) => ({
  date: day.date,
  interviews: day.interviews,
  cumulative: dailyProgress.slice(0, index + 1).reduce((sum, d) => sum + d.interviews, 0)
}));
```

---

## 🛠️ API Implementation Patterns

### Controller Pattern
```typescript
export const getAnalyticsData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Log request
    logger.info('Fetching analytics data', { userId: req.user?.id });

    // Execute database queries
    const data = await executeAnalyticsQueryOne<DataType>(
      'SELECT * FROM table WHERE condition = ?',
      [parameter]
    );

    // Process and format data
    const processedData = processAnalyticsData(data);

    // Log success
    logger.info('Analytics data retrieved successfully', { userId: req.user?.id });

    // Return response
    return ResponseHelper.success(res, 'Analytics data retrieved successfully', processedData);
  } catch (error) {
    logger.error('Error fetching analytics data:', { error, userId: req.user?.id });
    next(error);
  }
};
```

### Route Pattern
```typescript
/**
 * GET /api/dashboard/endpoint
 * Description of analytics endpoint
 * PRIMARY USED IN [ROLE] DASHBOARD - Specific use case
 */
router.get('/endpoint', requireAuthMiddleware, analyticsController.getAnalyticsData);
```

### Swagger Documentation Pattern
```typescript
/**
 * @swagger
 * /api/dashboard/endpoint:
 *   get:
 *     summary: Get analytics data (PRIMARY USED IN [ROLE] DASHBOARD)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AnalyticsData'
 */
```

---

## 🔒 Security and Access Control

### Role-Based Access
```typescript
// Check user role for analytics access
const hasAnalyticsAccess = (user: User, requiredRole: string) => {
  const roleHierarchy = { 'pmt': 1, 'admin': 2, 'super_admin': 3 };
  return roleHierarchy[user.role_name] >= roleHierarchy[requiredRole];
};

// Apply in middleware
const requireAnalyticsAccess = (requiredRole: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!hasAnalyticsAccess(req.user, requiredRole)) {
      throw new AuthorizationError('Insufficient permissions for analytics access');
    }
    next();
  };
};
```

### Data Privacy
- Sensitive data filtering based on user role
- Geographic data access restrictions
- Personal information protection
- Audit logging for data access

### Query Security
- Parameterized queries to prevent SQL injection
- Input validation and sanitization
- Rate limiting for analytics endpoints
- Caching strategies for performance

---

## 📊 Performance Optimization

### Database Optimization
```sql
-- Indexes for common queries
CREATE INDEX idx_interview_status ON interview(status);
CREATE INDEX idx_interview_geographic ON interview(district_code, ac_code, ps_code);
CREATE INDEX idx_interview_interviewer ON interview(interviewer_id);
CREATE INDEX idx_interview_created ON interview(created_at);
```

### Caching Strategies
```typescript
// Redis caching for frequently accessed data
const getCachedAnalytics = async (key: string, fetchFunction: () => Promise<any>) => {
  const cached = await redis.get(key);
  if (cached) {
    return JSON.parse(cached);
  }
  
  const data = await fetchFunction();
  await redis.setex(key, 300, JSON.stringify(data)); // 5 minute cache
  return data;
};
```

### Query Optimization
- Use appropriate indexes
- Limit result sets with pagination
- Use aggregation functions efficiently
- Implement query result caching

---

## 🧪 Testing Analytics APIs

### Unit Tests
```typescript
describe('Analytics Controller', () => {
  test('should return dashboard overview', async () => {
    const mockData = { total_interviews: 1000, valid_interviews: 800 };
    jest.spyOn(analyticsDb, 'executeAnalyticsQueryOne').mockResolvedValue(mockData);
    
    const response = await request(app)
      .get('/api/dashboard/overview')
      .set('Authorization', `Bearer ${validToken}`)
      .expect(200);
    
    expect(response.body.data.total_interviews).toBe(1000);
  });
});
```

### Integration Tests
```typescript
describe('Analytics API Integration', () => {
  test('should handle database connection errors', async () => {
    jest.spyOn(analyticsDb, 'executeAnalyticsQueryOne').mockRejectedValue(new Error('DB Error'));
    
    const response = await request(app)
      .get('/api/dashboard/overview')
      .set('Authorization', `Bearer ${validToken}`)
      .expect(500);
    
    expect(response.body.error.message).toContain('Internal server error');
  });
});
```

---

## 📱 Frontend Integration

### Dashboard Components
```typescript
// React component for analytics dashboard
const AnalyticsDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const response = await apiClient.get('/api/dashboard/overview');
        setOverview(response.data);
      } catch (error) {
        console.error('Failed to fetch overview:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="analytics-dashboard">
      <OverviewCards data={overview} />
      <ProgressCharts data={overview} />
      <StatusIndicators data={overview} />
    </div>
  );
};
```

### Real-time Updates
```typescript
// WebSocket integration for real-time analytics
const useRealTimeAnalytics = () => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:4001/analytics');
    
    ws.onmessage = (event) => {
      const update = JSON.parse(event.data);
      setData(update);
    };
    
    return () => ws.close();
  }, []);
  
  return data;
};
```

---

## 🚀 Future Enhancements

### Advanced Analytics
- Machine learning insights
- Predictive analytics
- Trend analysis
- Anomaly detection

### Additional Data Sources
- External API integrations
- Real-time data streams
- Historical data analysis
- Cross-platform analytics

### Performance Improvements
- GraphQL subscriptions for real-time data
- Advanced caching strategies
- Database sharding
- Microservices architecture

---

## 📚 API Reference Summary

### Analytics Endpoints
| Endpoint | Method | Description | Primary Role |
|----------|--------|-------------|--------------|
| `/api/dashboard/overview` | GET | Dashboard overview | PMT |
| `/api/dashboard/status-breakdown` | GET | Status breakdown | PMT |
| `/api/dashboard/ac-progress` | GET | AC progress | PMT |
| `/api/dashboard/polling-stations` | GET | Polling stations progress | PMT |
| `/api/dashboard/survey-dates` | GET | Survey dates | PMT |
| `/api/dashboard/sample-statistics` | GET | Sample statistics | PMT |

### Response Format
All analytics APIs return consistent JSON responses:
```json
{
  "success": boolean,
  "data": object,
  "message": string,
  "timestamp": string,
  "requestId": string
}
```

### Error Handling
- Consistent error response format
- Proper HTTP status codes
- Detailed error messages
- Request ID tracking

---

This comprehensive analytics API documentation provides everything needed to understand, implement, and integrate with the ConvergentView Portal Backend analytics system. The APIs are designed with role-based access control and provide powerful insights for survey management and data analysis.
