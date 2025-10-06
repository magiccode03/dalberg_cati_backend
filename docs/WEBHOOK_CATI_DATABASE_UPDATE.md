# Webhook Implementation - CATI Database Update

## 📋 **Overview**

The webhook implementation has been updated to use the **CATI database** (`wbtele_poll2024`) instead of the main MySQL database. This ensures that all Deepcall webhook data is stored in the same database as the CATI survey data.

---

## ✅ **Changes Made**

### **1. Repository Layer Updated**

**File**: `src/repositories/webhook.repository.ts`

**Changes**:
- Replaced all `executeQuery` calls with `executeCatiQuery`
- Replaced all `executeQueryOne` calls with `executeCatiQueryOne`
- Replaced `executeQuery` for inserts with `executeCatiInsert`
- All database operations now use the CATI database connection

**Before**:
```typescript
import { executeQuery, executeQueryOne } from '@/database/mysql';
```

**After**:
```typescript
import { executeCatiQuery, executeCatiQueryOne, executeCatiInsert } from '@/database/cati';
```

### **2. Database Migration Updated**

**File**: `database/migrations/07_create_call_reports_table.sql`

**Changes**:
- Added header comments specifying the CATI database
- Added note about running on `wbtele_poll2024` database

**Added**:
```sql
-- Database: CATI Database (wbtele_poll2024)
-- NOTE: This migration should be run on the CATI database specified in CATI_DB_DATABASE environment variable
```

### **3. Documentation Updated**

**File**: `WEBHOOK_IMPLEMENTATION_README.md`

**Changes**:
- Updated database setup instructions to specify CATI database
- Added environment variable configuration example
- Clarified that the webhook uses the existing CATI database connection

---

## 🗄️ **Database Configuration**

The webhook system now uses the CATI database connection configured in your `.env` file:

```env
CATI_DB_HOST=localhost
CATI_DB_PORT=3306
CATI_DB_USERNAME=your_username
CATI_DB_PASSWORD=your_password
CATI_DB_DATABASE=wbtele_poll2024
CATI_DB_SSL=false
```

### **Connection Pool**

The CATI database connection pool is configured in `src/database/cati.ts`:
- Connection limit: 20
- Wait for connections: true
- Queue limit: 0 (unlimited)
- Acquire timeout: 60 seconds
- Reconnect: enabled
- Charset: utf8mb4

---

## 🚀 **Setup Instructions**

### **Step 1: Connect to CATI Database**

```bash
mysql -u your_username -p
```

```sql
USE wbtele_poll2024;
```

### **Step 2: Run Migration**

```sql
SOURCE database/migrations/07_create_call_reports_table.sql;
```

This will create:
- `call_reports` table with all required fields
- Indexes for optimal query performance
- Database views for analytics:
  - `call_status_summary`
  - `agent_performance_summary`
  - `campaign_analysis_summary`

### **Step 3: Verify Tables**

```sql
-- Check if call_reports table exists
SHOW TABLES LIKE 'call_reports';

-- View table structure
DESC call_reports;

-- Check views
SHOW FULL TABLES WHERE TABLE_TYPE = 'VIEW';
```

---

## 📊 **Data Storage**

All webhook data is now stored in the CATI database (`wbtele_poll2024`):

### **Tables**
- `call_reports` - Main table for all Deepcall webhook data

### **Views**
- `call_status_summary` - Aggregated call status statistics
- `agent_performance_summary` - Agent performance metrics
- `campaign_analysis_summary` - Campaign analysis data

### **Data Isolation**

- **Main Database** (`convergentview_portal`): User management, roles, authentication
- **Analytics Database**: PMT dashboard analytics, QC reports
- **CATI Database** (`wbtele_poll2024`): Survey data, AC details, interview data, **webhook call reports**

---

## 🔧 **Technical Details**

### **Database Connection**

The webhook repository uses the CATI database connection pool:

```typescript
// All queries use CATI database
const results = await executeCatiQuery(query, params);
const singleResult = await executeCatiQueryOne(query, params);
const { insertId } = await executeCatiInsert(query, params);
```

### **Transaction Support**

For complex operations requiring transactions:

```typescript
import { executeCatiTransaction } from '@/database/cati';

await executeCatiTransaction(async (connection) => {
  // Multiple queries within transaction
  await connection.query(query1, params1);
  await connection.query(query2, params2);
  // Transaction automatically commits on success
});
```

### **Error Handling**

- Connection retries with exponential backoff
- Automatic reconnection on connection loss
- Detailed error logging
- Graceful fallback for failed operations

---

## 🧪 **Testing**

### **Test Database Connection**

```bash
# Start the server
npm run dev

# Test health check endpoint
curl http://localhost:4001/api/webhooks/health
```

Expected response:
```json
{
  "success": true,
  "message": "Webhook service is healthy",
  "data": {
    "status": "healthy",
    "timestamp": "2025-01-03T...",
    "uptime": 123.456
  }
}
```

### **Test Webhook Endpoints**

```bash
# Run the test script
node test-webhook-endpoints.js
```

This will test:
1. Webhook verification endpoint
2. Health check endpoint
3. Call report submission
4. Call report retrieval
5. Analytics endpoints

---

## 📈 **Benefits**

### **1. Data Consolidation**
- All CATI-related data (surveys, interviews, call reports) in one database
- Easier to maintain and backup
- Reduced cross-database queries

### **2. Performance**
- Optimized connection pooling for CATI operations
- Dedicated indexes for webhook queries
- Efficient data retrieval for analytics

### **3. Scalability**
- Independent database scaling
- Better resource management
- Isolated database maintenance

### **4. Security**
- Separate database credentials
- Independent access control
- Isolated data storage

---

## 🔍 **Verification Checklist**

- [ ] CATI database environment variables configured
- [ ] Migration script executed on `wbtele_poll2024` database
- [ ] `call_reports` table created successfully
- [ ] Database views created successfully
- [ ] Server starts without errors
- [ ] Health check endpoint responds correctly
- [ ] Webhook verification endpoint responds with "GODBLESSYOU"
- [ ] Test call report can be submitted successfully
- [ ] Call reports can be retrieved from database
- [ ] Analytics endpoints return correct data

---

## 📞 **Troubleshooting**

### **Issue: Connection Error**

**Symptom**: "Failed to connect to CATI database"

**Solution**:
1. Verify CATI_DB_* environment variables
2. Check database server is running
3. Verify database credentials
4. Check firewall settings

```bash
# Test MySQL connection
mysql -h $CATI_DB_HOST -P $CATI_DB_PORT -u $CATI_DB_USERNAME -p$CATI_DB_PASSWORD $CATI_DB_DATABASE
```

### **Issue: Table Not Found**

**Symptom**: "Table 'wbtele_poll2024.call_reports' doesn't exist"

**Solution**:
1. Verify you're connected to the correct database
2. Run the migration script
3. Check table exists: `SHOW TABLES LIKE 'call_reports';`

### **Issue: Insert Errors**

**Symptom**: Errors when inserting webhook data

**Solution**:
1. Check table structure matches migration
2. Verify JSON fields are properly formatted
3. Check for data type mismatches
4. Review application logs for details

---

## 🎯 **Next Steps**

1. **Monitor Performance**: Track webhook processing times
2. **Set Up Backups**: Regular backups of CATI database
3. **Add Monitoring**: Set up alerts for webhook failures
4. **Optimize Queries**: Add indexes as needed based on usage
5. **Scale Resources**: Adjust connection pool size if needed

---

## 📚 **Related Documentation**

- **Main Documentation**: `WEBHOOK_IMPLEMENTATION_README.md`
- **Implementation Guide**: `WEBHOOK_IMPLEMENTATION_GUIDE.md`
- **Database Migration**: `database/migrations/07_create_call_reports_table.sql`
- **Test Script**: `test-webhook-endpoints.js`

---

## ✅ **Summary**

The webhook implementation is now fully integrated with the CATI database (`wbtele_poll2024`). All Deepcall webhook data will be stored alongside other CATI-related data, providing a centralized location for all calling and survey information.

**Key Points**:
- ✅ All database operations use CATI connection
- ✅ Migration script updated for CATI database
- ✅ Documentation updated with CATI configuration
- ✅ Build successful, no compilation errors
- ✅ Ready for testing and deployment
