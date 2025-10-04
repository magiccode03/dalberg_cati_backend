# Webhook Implementation - Deepcall Integration

## 🎯 **Overview**

This implementation provides comprehensive webhook endpoints for integrating with Deepcall's calling system. It includes verification endpoints, call report processing, analytics, and full database storage capabilities.

---

## 🚀 **Quick Start**

### **1. Database Setup**

The webhook system uses the **CATI database** (`wbtele_poll2024`) configured in your `CATI_DB_DATABASE` environment variable.

First, run the database migration to create the `call_reports` table:

```sql
-- Connect to the CATI database (wbtele_poll2024)
USE wbtele_poll2024;

-- Run the migration script
SOURCE database/migrations/07_create_call_reports_table.sql;
```

**Note**: Make sure your `.env` file has the CATI database configured:
```env
CATI_DB_HOST=localhost
CATI_DB_PORT=3306
CATI_DB_USERNAME=your_username
CATI_DB_PASSWORD=your_password
CATI_DB_DATABASE=wbtele_poll2024
CATI_DB_SSL=false
```

### **2. Environment Configuration**

The webhook endpoints are ready to use with the existing CATI database configuration. No additional environment variables are needed beyond the standard CATI_DB_* variables.

### **3. Start the Server**

```bash
npm run dev
```

The webhook endpoints will be available at:
- **Base URL**: `http://localhost:4001/api/webhooks`
- **Swagger Documentation**: `http://localhost:4001/api-docs`

---

## 📡 **API Endpoints**

### **Webhook Verification**
```
POST /api/webhooks/verify
GET /api/webhooks/verify
```
**Purpose**: Endpoints for Deepcall webhook verification  
**Response**: `GODBLESSYOU` (required by Deepcall)  
**Authentication**: None required  
**Notes**: 
- POST endpoint accepts verification payload
- GET endpoint is a simple verification check

### **Call Report Processing**
```
POST /api/webhooks/reports
```
**Purpose**: Receive and process call reports from Deepcall  
**Authentication**: None required (webhook endpoint)  
**Payload**: Complete Deepcall webhook payload (see schema below)

### **Get Call Reports**
```
GET /api/webhooks/reports
```
**Purpose**: Retrieve call reports with filtering and pagination  
**Authentication**: None required  
**Query Parameters**:
- `call_id` - Filter by call ID
- `call_status` - Filter by call status (3-19)
- `call_type` - Filter by call type (IBD, OBD, CTC, QC)
- `user_id` - Filter by user ID
- `campaign_id` - Filter by campaign ID
- `date_from` - Filter by date from
- `date_to` - Filter by date to
- `master_agent` - Filter by master agent ID
- `page` - Page number (default: 1)
- `limit` - Records per page (default: 10, max: 100)

### **Get Call Report by ID**
```
GET /api/webhooks/reports/{callId}
```
**Purpose**: Retrieve a specific call report by call ID  
**Authentication**: None required

### **Analytics Endpoints**

#### **Call Status Summary**
```
GET /api/webhooks/analytics/call-status-summary
```
**Purpose**: Get summary statistics for call statuses  
**Query Parameters**: `date_from`, `date_to`

#### **Agent Performance**
```
GET /api/webhooks/analytics/agent-performance
```
**Purpose**: Get performance statistics for agents  
**Query Parameters**: `date_from`, `date_to`

#### **Campaign Analysis**
```
GET /api/webhooks/analytics/campaign-analysis
```
**Purpose**: Get analysis statistics for campaigns  
**Query Parameters**: `date_from`, `date_to`

### **Health Check**
```
GET /api/webhooks/health
```
**Purpose**: Check webhook service health status

---

## 📊 **Database Schema**

### **call_reports Table**

The `call_reports` table stores all webhook data with the following key fields:

| Field | Type | Description |
|-------|------|-------------|
| `id` | BIGINT | Primary key |
| `call_id` | VARCHAR(255) | Unique call identifier |
| `call_status` | INT | Call status code (3-19) |
| `call_type` | ENUM | Call type (IBD, OBD, CTC, QC) |
| `user_id` | VARCHAR(255) | User ID |
| `campaign_id` | INT | Campaign ID |
| `master_agent` | INT | First attending agent ID |
| `ivr_duration` | INT | IVR duration in seconds |
| `talk_duration` | INT | Talk duration in seconds |
| `created_at` | TIMESTAMP | Record creation time |

**JSON Fields** (stored as JSON strings):
- `total_credits_used` - Credit usage details
- `ivr_ids` - IVR IDs used during call
- `agent_history` - IDs of all agents called
- `agent_answered_history` - IDs of agents who answered
- `agent_history_detail` - Detailed agent information
- `number_history` - Phone numbers called (CTC)
- `number_history_detail` - Detailed number information
- `recordings` - Recording information
- `cli_array` - Caller ID information

---

## 🧪 **Testing**

### **1. Test Webhook Verification**

```bash
# POST method (with payload)
curl -X POST http://localhost:4001/api/webhooks/verify \
  -H "Content-Type: application/json" \
  -d '{"verification": true}'

# GET method (simple verification)
curl http://localhost:4001/api/webhooks/verify

# Expected Response: GODBLESSYOU
```

### **2. Test Call Report Webhook**

```bash
curl -X POST http://localhost:4001/api/webhooks/reports \
  -H "Content-Type: application/json" \
  -d '{
    "callId": "test_call_001",
    "callStatus": 3,
    "cType": "QC",
    "campId": -1,
    "userId": "test_user_001",
    "masterAgent": 136,
    "masterGroupId": 0,
    "ivrDuration": 235,
    "talkDuration": 235,
    "lastFirstDuration": 247,
    "hangupBySourceDetected": 0,
    "forward": "false",
    "totalCreditsUsed": {"freeHit": 0, "paidHit": 0, "amount": 0},
    "ivrIdArr": [176],
    "aH": [136],
    "aAnsH": [136],
    "aHDetail": [{"agentId": 136, "status": "answered"}],
    "nH": [],
    "nHDetail": [],
    "recordings": [],
    "cliArr": {"136": ["9197828XXXXX"]}
  }'
```

### **3. Test Analytics Endpoints**

```bash
# Get call status summary
curl http://localhost:4001/api/webhooks/analytics/call-status-summary

# Get agent performance
curl http://localhost:4001/api/webhooks/analytics/agent-performance

# Get campaign analysis
curl http://localhost:4001/api/webhooks/analytics/campaign-analysis
```

### **4. Automated Testing**

Run the comprehensive test script:

```bash
node test-webhook-endpoints.js
```

This script tests all endpoints and verifies the complete webhook flow.

---

## 📋 **Sample Webhook Payload**

```json
{
  "callId": "knk1qft1161857267828372659",
  "callStatus": 3,
  "cType": "QC",
  "DID": null,
  "campId": -1,
  "ivrSTime": "2021-04-16 17:00:50",
  "ivrETime": "2021-04-16 17:04:45",
  "ivrDuration": 235,
  "userId": "87164080",
  "cNumber": "9190000XXXXX",
  "masterAgent": 136,
  "masterAgentNumber": "9197828XXXXX",
  "masterGroupId": 0,
  "firstAttended": "agent",
  "firstAnswerTime": "2021-04-16 17:00:38",
  "lastHangupTime": "2021-04-16 17:04:45",
  "lastFirstDuration": 247,
  "talkDuration": 235,
  "custAnswerSTime": "2021-04-16 17:00:50",
  "custAnswerETime": "2021-04-16 17:04:45",
  "custAnswerDuration": 235,
  "agentOnCallDuration": 247,
  "totalHoldDuration": 0,
  "forward": "false",
  "ivrExecuteFlow": "#2,#3,#1,HANGUP",
  "HangupBySourceDetected": 0,
  "totalCreditsUsed": {
    "freeHit": 0,
    "paidHit": 0,
    "amount": 0
  },
  "ivrIdArr": [176],
  "aH": [136],
  "aAnsH": [136],
  "nH": [],
  "recordings": [
    {
      "nodeid": "#3",
      "visitId": "1618572632763",
      "file": "/202104/knk1qft1161857267828372659_97828XXXXX_2021-4-16-17-0-49_QC.wav",
      "time": "2021-04-16 17:00:49"
    }
  ],
  "cliArr": {
    "136": ["9197828XXXXX"],
    "customer": ["9190000XXXXX"]
  },
  "aHDetail": [
    {
      "CTC": null,
      "agentId": 136,
      "groupId": 0,
      "status": "answered",
      "recording": "/202104/knk1qft1161857267828372659_97828XXXXX_2021-4-16-17-0-49_QC.wav",
      "ping": "direct",
      "agentNumber": "9197828XXXXX",
      "visitId": "1618572632763_0",
      "nodeId": "#3",
      "totalRingDuration": 4,
      "totalHoldDuration": 0,
      "talkDuration": 235,
      "talkSTime": "2021-04-16 17:00:50",
      "talkETime": "2021-04-16 17:04:45",
      "answerSTime": "2021-04-16 17:00:38",
      "answerETime": "2021-04-16 17:04:45",
      "answerDuration": 247,
      "cli": "917447133300",
      "retry": 0
    }
  ],
  "nHDetail": []
}
```

---

## 🔧 **Configuration**

### **Deepcall Webhook Setup**

1. **Webhook URL**: `http://your-domain.com/api/webhooks/reports`
2. **Verification URL**: `http://your-domain.com/api/webhooks/verify`
3. **Response**: The verification endpoint responds with `GODBLESSYOU` as required by Deepcall

### **Rate Limiting** (Optional)

To add rate limiting to webhook endpoints, uncomment the rate limiter in `src/routes/webhook.routes.ts`:

```typescript
import { rateLimiter } from '@/middleware/rate-limiter';
router.use(rateLimiter);
```

### **Authentication** (Optional)

If you need to add authentication to webhook endpoints (not recommended for external webhooks), add the authentication middleware:

```typescript
import { requireAuthMiddleware } from '@/middleware/auth';
router.use('/reports', requireAuthMiddleware);
```

---

## 📈 **Analytics & Reporting**

The webhook system provides several built-in analytics endpoints:

### **Call Status Summary**
- Total calls by status
- Average durations
- Success rates

### **Agent Performance**
- Total calls per agent
- Answer rates
- Average talk durations

### **Campaign Analysis**
- Performance by campaign
- Success rates
- Duration analysis

### **Database Views**

The system creates helpful database views:
- `call_status_summary` - Aggregated call status data
- `agent_performance_summary` - Agent performance metrics
- `campaign_analysis_summary` - Campaign performance data

---

## 🚨 **Error Handling**

The webhook system includes comprehensive error handling:

1. **Validation Errors**: Invalid payload data
2. **Database Errors**: Connection or query issues
3. **Processing Errors**: Business logic failures
4. **Idempotency**: Duplicate call reports are handled gracefully

All errors are logged with detailed context for debugging.

---

## 🔒 **Security Considerations**

1. **Input Validation**: All webhook payloads are validated
2. **Rate Limiting**: Can be enabled to prevent abuse
3. **Error Logging**: Sensitive data is not logged
4. **Database Security**: Prepared statements prevent SQL injection
5. **Idempotency**: Duplicate requests are handled safely

---

## 📚 **Documentation**

- **Swagger UI**: `http://localhost:4001/api-docs`
- **API Schema**: Complete OpenAPI 3.0 specification
- **Implementation Guide**: See `WEBHOOK_IMPLEMENTATION_GUIDE.md`

---

## 🎯 **Best Practices**

1. **Always respond quickly** to webhook requests (< 5 seconds)
2. **Implement idempotency** to handle duplicate deliveries
3. **Monitor webhook performance** and set up alerts
4. **Store raw webhook data** for debugging and compliance
5. **Use proper logging** for troubleshooting
6. **Test thoroughly** with sample data before going live

---

## 🆘 **Troubleshooting**

### **Common Issues**

1. **Webhook not receiving data**
   - Check if webhook URL is accessible
   - Verify webhook verification response
   - Check firewall and network settings

2. **Data processing errors**
   - Validate JSON structure
   - Check database connections
   - Review error logs

3. **Performance issues**
   - Monitor response times
   - Check database query performance
   - Implement proper indexing

### **Logs**

Check the application logs for detailed error information:
```bash
# Application logs
tail -f logs/app.log

# Error logs
tail -f logs/error.log
```

---

## 📞 **Support**

For technical support or questions about the webhook implementation:
1. Check the logs for error details
2. Verify the webhook payload format
3. Test with the provided test scripts
4. Review the Swagger documentation

---

## 🎉 **Success!**

Your webhook implementation is now ready to receive and process Deepcall call reports! 

**Next Steps:**
1. Run the database migration
2. Test the endpoints with the provided scripts
3. Configure your Deepcall webhook URL
4. Monitor the logs for incoming call reports
5. Use the analytics endpoints to gain insights into call performance
