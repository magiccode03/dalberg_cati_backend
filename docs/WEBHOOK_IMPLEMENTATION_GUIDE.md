# Webhook Implementation Guide
## Deepcall Report Webhook Integration

### 📋 **Overview**

This document provides a comprehensive guide for implementing Deepcall report webhooks in your system. Webhooks are essential for integrating your CRM with Deepcall's calling environment to receive real-time call reports and analytics.

---

## 🎯 **Webhook Setup Requirements**

### **1. Webhook Verification Process**

Before a webhook can receive reports, it must be verified and activated:

1. **Valid URL**: The webhook endpoint must be a valid, accessible URL
2. **Response Requirement**: Must respond with `GODBLESSYOU` to verification requests
3. **System Verification**: Deepcall will verify and activate the webhook automatically

### **2. Webhook Configuration Options**

- **Single Webhook**: One webhook for all call types and campaigns
- **Multiple Webhooks**: Different webhooks based on:
  - Call type (IBD, OBD, CTC, QC)
  - DID numbers
  - Campaigns
  - Custom criteria

---

## 📊 **Webhook Data Format**

### **Core Call Information**

| Field | Type | Description |
|-------|------|-------------|
| `callId` | string | Unique identifier for each call |
| `callStatus` | integer | Status of the call (see status codes below) |
| `cType` | string | Call type: `IBD`, `OBD`, `CTC`, `QC` |
| `DID` | string \| null | DID Number (for IBD calls only) |
| `campId` | integer | Campaign ID (see campaign rules below) |
| `userId` | string | User ID |

### **Time Information**

| Field | Type | Format | Description |
|-------|------|--------|-------------|
| `ivrSTime` | string | `YYYY-MM-DD HH:MM:SS` | IVR Start Time (earliest time) |
| `ivrETime` | string | `YYYY-MM-DD HH:MM:SS` | IVR End Time (latest time) |
| `ivrDuration` | integer | seconds | Difference between ivrETime and ivrSTime |
| `firstAnswerTime` | string | `YYYY-MM-DD HH:MM:SS` | Answer time of firstAttended |
| `lastHangupTime` | string | `YYYY-MM-DD HH:MM:SS` | Hangup time of last disconnector |
| `lastFirstDuration` | integer | seconds | Actual call duration |
| `talkDuration` | integer | seconds | Total talk duration |
| `custAnswerSTime` | string | `YYYY-MM-DD HH:MM:SS` | Customer answer start time |
| `custAnswerETime` | string | `YYYY-MM-DD HH:MM:SS` | Customer answer end time |
| `custAnswerDuration` | integer | seconds | Customer answer duration |
| `agentOnCallDuration` | integer | seconds | Total agent connection duration |
| `totalHoldDuration` | integer | seconds | Total hold duration |

### **Call Participants**

| Field | Type | Description |
|-------|------|-------------|
| `cNumber` | string \| null | Customer Number (E164 format) |
| `masterNumCTC` | string \| null | Master number for CTC calls |
| `masterAgent` | integer | First attending agent ID |
| `masterAgentNumber` | string \| null | Master agent number (E164 format) |
| `masterGroupId` | integer | Agent Group ID for masterAgent |
| `firstAttended` | string | First answerer: `customer`, `agent`, or `null` |

### **Call Flow & Control**

| Field | Type | Description |
|-------|------|-------------|
| `ivrExecuteFlow` | string | Node-by-node IVR execution (e.g., "#2,#8,#9,HANGUP") |
| `HangupBySourceDetected` | integer | `0`: customer/caller, `1`: system |
| `forward` | string | `true` if forwarded by agent, `false` otherwise |

### **Credits & Resources**

| Field | Type | Description |
|-------|------|-------------|
| `totalCreditsUsed` | JSON | Credit usage details: `{freeHit, paidHit, amount}` |
| `ivrIdArr` | integer[] | IVR IDs used during call |

---

## 📞 **Call Status Codes**

| Code | Description (General) | Description (CTC) |
|------|----------------------|-------------------|
| 3 | Both Answered | Both Answered |
| 4 | Cust. Ans. - Agent Unans. | To Ans. - From Unans. |
| 5 | Cust. Ans | To Ans |
| 6 | Cust. Unans - Agent Ans. | To Unans - From Ans. |
| 7 | Agent Unanswered | From Unanswered |
| 8 | Cust. Unans. | To Unans. |
| 9 | Both Unanswered | Both Unanswered |
| 10 | Agent Ans. | From Ans. |
| 11 | Rejected Call | Rejected Call |
| 12 | Skipped | Skipped |
| 13 | Agent Failed | From Failed |
| 14 | Cust. Failed - Agent Ans. | To Failed - From Ans. |
| 15 | Cust. Failed | To Failed |
| 16 | Cust. Ans - Agent Failed | To Ans - From Failed |
| 17 | Agent Busy | From Busy |
| 18 | Cust. Ans - Agent Not Found | To Ans - From Not Found |
| 19 | Cust. Unans - Agent Busy | To Unans - From Busy |

---

## 🎯 **Campaign ID Rules**

| Call Type | Campaign ID Rules |
|-----------|-------------------|
| **OBD** | Value > 0 |
| **QC, CTC** | Value >= -1 |
| **IBD** | Value = 0 |
| **Default Campaign** | Value = -1 |

---

## 👥 **Agent & Number History**

### **Agent History (aH)**
- **Type**: Integer array
- **Description**: IDs of all agents called during the call (answered or not)
- **Example**: `[202, 301, 258]`

### **Agent Answered History (aAnsH)**
- **Type**: Integer array
- **Description**: IDs of agents who answered the call
- **Example**: `[202, 301]`

### **Agent History Detail (aHDetail)**
- **Type**: JSON Array
- **Description**: Meta information for each agent in aH (same order)

#### **aHDetail Attributes**

| Field | Type | Description |
|-------|------|-------------|
| `CTC` | string \| null | `null`, `to`, or `from` |
| `agentId` | integer | Agent ID |
| `groupId` | integer | Group ID at calling time |
| `status` | string | `answered` or `failed` |
| `recording` | string | Recording file path |
| `ping` | string | `direct` or `forward` |
| `agentNumber` | string | Agent number (E164 format) |
| `visitId` | string | Unique visit ID |
| `nodeId` | string | Node ID (e.g., "#7") |
| `totalRingDuration` | integer | Ring duration (seconds) |
| `totalHoldDuration` | integer | Hold duration (seconds) |
| `talkDuration` | integer | Talk duration (seconds) |
| `talkSTime` | string | Talk start time |
| `talkETime` | string | Talk end time |
| `answerSTime` | string | Answer start time |
| `answerETime` | string | Answer end time |
| `answerDuration` | integer | Answer duration (seconds) |
| `cli` | string | Caller ID (E164 format) |
| `retry` | integer | Retry count |

### **Number History (nH)**
- **Type**: String array (E164 format)
- **Description**: All phone numbers called during CTC calls
- **Example**: `["919000000000", "919000000001"]`

### **Number History Detail (nHDetail)**
- **Type**: JSON Array
- **Description**: Meta information for each number in nH (same order)

#### **nHDetail Attributes**

| Field | Type | Description |
|-------|------|-------------|
| `CTC` | string \| null | `null`, `to`, or `from` |
| `status` | string | `answered` or `failed` |
| `recording` | string | Recording file path |
| `ping` | string | `direct` or `forward` |
| `number` | string | Number passed in CTC API |
| `visitId` | string | Unique visit ID |
| `nodeId` | string \| null | Node ID (e.g., "#7") |
| `totalRingDuration` | integer | Ring duration (seconds) |
| `totalHoldDuration` | integer | Hold duration (seconds) |
| `talkDuration` | integer | Talk duration (seconds) |
| `talkSTime` | string | Talk start time |
| `talkETime` | string | Talk end time |
| `answerSTime` | string | Answer start time |
| `answerETime` | string | Answer end time |
| `answerDuration` | integer | Answer duration (seconds) |
| `cli` | string | Caller ID (E164 format) |
| `retry` | integer | Retry count |

---

## 🎵 **Recording Information**

### **Recordings Array**
- **Type**: JSON Array
- **Description**: Information about call recordings

#### **Recording Attributes**

| Field | Type | Description |
|-------|------|-------------|
| `nodeid` | string | Node ID |
| `visitId` | string | Visit ID of agent/number |
| `file` | string | Recording file path |
| `time` | string | Recording time |

### **CLI Array**
- **Type**: JSON Object
- **Description**: Caller ID information grouped by agent and customer
- **Example**: 
```json
{
  "136": ["9197828XXXXX"],
  "customer": ["9190000XXXXX"]
}
```

---

## 💻 **Implementation Examples**

### **Node.js/Express Implementation**

```javascript
const express = require('express');
const app = express();

app.use(express.json());

// Webhook verification endpoint
app.post('/webhook/verify', (req, res) => {
  // Respond with GODBLESSYOU for verification
  res.send('GODBLESSYOU');
});

// Webhook endpoint for receiving reports
app.post('/webhook/reports', (req, res) => {
  try {
    const callReport = req.body;
    
    // Process the call report
    console.log('Received call report:', {
      callId: callReport.callId,
      callStatus: callReport.callStatus,
      cType: callReport.cType,
      duration: callReport.ivrDuration
    });
    
    // Save to database
    await saveCallReport(callReport);
    
    // Send response
    res.status(200).json({ success: true, message: 'Report received' });
    
  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ success: false, message: 'Error processing report' });
  }
});

async function saveCallReport(report) {
  // Database save logic here
  // Example: Save to MongoDB, PostgreSQL, etc.
}
```

### **Python/Flask Implementation**

```python
from flask import Flask, request, jsonify
import json

app = Flask(__name__)

@app.route('/webhook/verify', methods=['POST'])
def verify_webhook():
    # Respond with GODBLESSYOU for verification
    return 'GODBLESSYOU'

@app.route('/webhook/reports', methods=['POST'])
def receive_reports():
    try:
        call_report = request.get_json()
        
        # Process the call report
        print(f"Received call report: {call_report['callId']}")
        
        # Save to database
        save_call_report(call_report)
        
        return jsonify({"success": True, "message": "Report received"})
        
    except Exception as e:
        print(f"Error processing webhook: {e}")
        return jsonify({"success": False, "message": "Error processing report"}), 500

def save_call_report(report):
    # Database save logic here
    pass
```

### **PHP Implementation**

```php
<?php
// webhook.php

// Handle webhook verification
if ($_POST && isset($_POST['verification'])) {
    echo 'GODBLESSYOU';
    exit;
}

// Handle webhook reports
if ($_POST && !isset($_POST['verification'])) {
    try {
        $input = file_get_contents('php://input');
        $callReport = json_decode($input, true);
        
        // Process the call report
        error_log("Received call report: " . $callReport['callId']);
        
        // Save to database
        saveCallReport($callReport);
        
        http_response_code(200);
        echo json_encode(['success' => true, 'message' => 'Report received']);
        
    } catch (Exception $e) {
        error_log("Error processing webhook: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error processing report']);
    }
}

function saveCallReport($report) {
    // Database save logic here
}
?>
```

---

## 🗄️ **Database Schema Recommendations**

### **Call Reports Table**

```sql
CREATE TABLE call_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    call_id VARCHAR(255) UNIQUE NOT NULL,
    call_status INT NOT NULL,
    call_type ENUM('IBD', 'OBD', 'CTC', 'QC') NOT NULL,
    did_number VARCHAR(50),
    campaign_id INT,
    user_id VARCHAR(255),
    customer_number VARCHAR(50),
    master_agent INT,
    master_agent_number VARCHAR(50),
    master_group_id INT,
    first_attended ENUM('customer', 'agent') NULL,
    
    -- Time fields
    ivr_start_time DATETIME,
    ivr_end_time DATETIME,
    ivr_duration INT,
    first_answer_time DATETIME,
    last_hangup_time DATETIME,
    last_first_duration INT,
    talk_duration INT,
    customer_answer_start_time DATETIME,
    customer_answer_end_time DATETIME,
    customer_answer_duration INT,
    agent_on_call_duration INT,
    total_hold_duration INT,
    
    -- Call flow
    ivr_execute_flow TEXT,
    hangup_by_source INT,
    forward BOOLEAN DEFAULT FALSE,
    
    -- Credits
    total_credits_used JSON,
    ivr_ids JSON,
    
    -- Agent and number history
    agent_history JSON,
    agent_answered_history JSON,
    agent_history_detail JSON,
    number_history JSON,
    number_history_detail JSON,
    
    -- Recordings
    recordings JSON,
    cli_array JSON,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_call_id (call_id),
    INDEX idx_call_status (call_status),
    INDEX idx_call_type (call_type),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
);
```

---

## 🔒 **Security Considerations**

### **1. Webhook Authentication**
```javascript
// Verify webhook signature (if provided by Deepcall)
function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return signature === expectedSignature;
}
```

### **2. Rate Limiting**
```javascript
const rateLimit = require('express-rate-limit');

const webhookLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000 // limit each IP to 1000 requests per windowMs
});

app.use('/webhook', webhookLimiter);
```

### **3. Input Validation**
```javascript
const Joi = require('joi');

const callReportSchema = Joi.object({
  callId: Joi.string().required(),
  callStatus: Joi.number().integer().min(3).max(19).required(),
  cType: Joi.string().valid('IBD', 'OBD', 'CTC', 'QC').required(),
  // ... other validations
});

app.post('/webhook/reports', (req, res) => {
  const { error, value } = callReportSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ error: error.details[0].message });
  }
  // Process validated data
});
```

---

## 📊 **Analytics & Reporting**

### **Call Status Summary**
```sql
SELECT 
    call_status,
    COUNT(*) as count,
    AVG(ivr_duration) as avg_duration,
    AVG(talk_duration) as avg_talk_duration
FROM call_reports 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
GROUP BY call_status;
```

### **Agent Performance**
```sql
SELECT 
    JSON_UNQUOTE(JSON_EXTRACT(agent_history_detail, '$[0].agentId')) as agent_id,
    COUNT(*) as total_calls,
    SUM(JSON_UNQUOTE(JSON_EXTRACT(agent_history_detail, '$[0].status')) = 'answered') as answered_calls,
    AVG(JSON_UNQUOTE(JSON_EXTRACT(agent_history_detail, '$[0].talkDuration'))) as avg_talk_duration
FROM call_reports 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
GROUP BY agent_id;
```

### **Campaign Analysis**
```sql
SELECT 
    campaign_id,
    call_type,
    COUNT(*) as total_calls,
    AVG(ivr_duration) as avg_duration,
    SUM(CASE WHEN call_status = 3 THEN 1 ELSE 0 END) as successful_calls
FROM call_reports 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
GROUP BY campaign_id, call_type;
```

---

## 🚨 **Error Handling & Monitoring**

### **Error Logging**
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'webhook-errors.log' }),
    new winston.transports.Console()
  ]
});

app.post('/webhook/reports', (req, res) => {
  try {
    // Process webhook
  } catch (error) {
    logger.error('Webhook processing error', {
      error: error.message,
      stack: error.stack,
      payload: req.body
    });
    res.status(500).json({ success: false });
  }
});
```

### **Health Check Endpoint**
```javascript
app.get('/webhook/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

---

## 📋 **Testing Checklist**

### **Webhook Verification**
- [ ] Webhook responds with `GODBLESSYOU` to verification requests
- [ ] Webhook URL is accessible from external networks
- [ ] HTTPS is used for webhook endpoint (recommended)

### **Data Processing**
- [ ] All required fields are processed correctly
- [ ] JSON data is parsed without errors
- [ ] Database storage is working properly
- [ ] Error handling is implemented

### **Performance**
- [ ] Webhook responds within acceptable time limits
- [ ] Rate limiting is implemented
- [ ] Database queries are optimized
- [ ] Memory usage is monitored

### **Security**
- [ ] Input validation is implemented
- [ ] Authentication/authorization is in place (if applicable)
- [ ] Sensitive data is handled securely
- [ ] Logs don't contain sensitive information

---

## 📞 **Sample Webhook Payload**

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
  "masterNumCTC": null,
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

## 🎯 **Best Practices**

1. **Always respond quickly** to webhook requests (within 5 seconds)
2. **Implement idempotency** to handle duplicate webhook deliveries
3. **Use database transactions** for data consistency
4. **Monitor webhook performance** and set up alerts
5. **Implement retry logic** for failed webhook processing
6. **Store raw webhook data** for debugging and compliance
7. **Use proper logging** for troubleshooting
8. **Implement webhook versioning** for future updates
9. **Test thoroughly** with sample data before going live
10. **Have a backup plan** for webhook failures

---

## 📞 **Support & Troubleshooting**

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

### **Contact Information**
For technical support or questions about webhook implementation, contact the Deepcall support team or refer to the official documentation.
