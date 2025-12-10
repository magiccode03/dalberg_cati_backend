# Security Fixes - Implementation Guide

## 1. Fix Unsafe eval() in Form Config Service

### Current Issue
`src/utils/form-config.service.ts:129` uses `new Function()` which is unsafe and can lead to code injection.

### Solution: Replace with Safe Expression Evaluator

**Option 1: Use expr-eval library (Recommended)**

1. Install the library:
   ```bash
   npm install expr-eval
   npm install --save-dev @types/expr-eval
   ```

2. Update `src/utils/form-config.service.ts`:

```typescript
import { Parser } from 'expr-eval';

// Replace the evaluateCondition method:
private static evaluateCondition(condition: string, value: any): boolean {
  try {
    // Create parser instance
    const parser = new Parser();
    
    // Replace "value" with the actual numeric value
    const conditionStr = condition.replace(/value/g, String(value));
    
    // Parse and evaluate safely
    const expr = parser.parse(conditionStr);
    return expr.evaluate({});
  } catch (error) {
    logger.warn(`Error evaluating condition: ${condition}`, { value, error });
    return false;
  }
}
```

**Option 2: Simple Regex-based Evaluator (No Dependencies)**

If you want to avoid adding dependencies, use a simple regex-based evaluator:

```typescript
private static evaluateCondition(condition: string, value: any): boolean {
  try {
    // Only allow simple comparison operators for safety
    const safePattern = /^value\s*(<|>|<=|>=|==|!=)\s*(-?\d+(?:\.\d+)?)$/;
    const normalizedCondition = condition.trim();
    
    if (!safePattern.test(normalizedCondition)) {
      logger.warn(`Unsafe condition format: ${condition}`);
      return false;
    }
    
    // Extract operator and number
    const match = normalizedCondition.match(safePattern);
    if (!match) return false;
    
    const operator = match[1];
    const compareValue = parseFloat(match[2]);
    const numValue = parseFloat(String(value));
    
    // Evaluate safely
    switch (operator) {
      case '<': return numValue < compareValue;
      case '>': return numValue > compareValue;
      case '<=': return numValue <= compareValue;
      case '>=': return numValue >= compareValue;
      case '==': return numValue === compareValue;
      case '!=': return numValue !== compareValue;
      default: return false;
    }
  } catch (error) {
    logger.warn(`Error evaluating condition: ${condition}`, { value, error });
    return false;
  }
}
```

## 2. Secure Cron Job Command Execution

### Current Issue
`src/services/cron-job-scheduler.service.ts` allows arbitrary command execution which is a security risk.

### Solution: Add Command Whitelisting

Update `executeCommandJob` method:

```typescript
/**
 * Allowed commands whitelist
 */
private static readonly ALLOWED_COMMANDS = [
  'npm',
  'node',
  'tsx',
  'ts-node',
  'npx',
  'echo',
  'ls',
  'cat',
  'grep',
  // Add other safe commands as needed
];

/**
 * Validate command before execution
 */
private validateCommand(command: string): boolean {
  // Extract base command (first word)
  const baseCommand = command.trim().split(/\s+/)[0];
  
  // Check if command is in whitelist
  if (!this.ALLOWED_COMMANDS.includes(baseCommand)) {
    logger.error('Command not in whitelist', { command, baseCommand });
    return false;
  }
  
  // Block dangerous patterns
  const dangerousPatterns = [
    /rm\s+-rf/,
    /mkfs/,
    /dd\s+if=/,
    /wget.*-O/,
    /curl.*-o/,
    /bash.*-c/,
    /sh.*-c/,
    /eval/,
    /exec/,
    />\s*\/dev/,
    /&&/,
    /\|/,
    /;/,
    /`/,
    /\$\(/,
  ];
  
  for (const pattern of dangerousPatterns) {
    if (pattern.test(command)) {
      logger.error('Dangerous command pattern detected', { command, pattern });
      return false;
    }
  }
  
  return true;
}

/**
 * Execute command job (updated with validation)
 */
private async executeCommandJob(job: ICronJob, executionId: string): Promise<any> {
  const config = job.config as any;
  const command = config.command;
  const workingDirectory = config.workingDirectory || process.cwd();
  const timeout = config.timeout || 60000;

  if (!command) {
    throw new Error('command is required for command jobs');
  }

  // Validate command before execution
  if (!this.validateCommand(command)) {
    throw new Error(`Command not allowed or contains dangerous patterns: ${command}`);
  }

  logger.info('CronJobSchedulerService: Executing validated command', {
    jobId: job.id,
    command,
    workingDirectory
  });

  // Rest of the method remains the same...
}
```

### Additional Security Measures

1. **Add Role-Based Access Control:**
   - Only allow admin users to create/modify cron jobs
   - Add permission checks before job execution

2. **Add Audit Logging:**
   - Log all command executions
   - Log who created/modified jobs
   - Alert on suspicious commands

3. **Rate Limiting:**
   - Limit number of jobs per user
   - Limit execution frequency

4. **Sandbox Execution:**
   - Consider running commands in Docker containers
   - Use process isolation
   - Limit resource usage (CPU, memory)

## 3. Secure API Endpoints

### Ensure Authentication on Cron Job Endpoints

Verify that all cron job management endpoints require authentication:

```typescript
// In routes/cron-job.routes.ts
import { authenticate } from '@/middleware/auth';
import { authorize } from '@/middleware/auth'; // Add role-based auth

// All cron job routes should require authentication
router.post('/cron-jobs', authenticate, authorize(['admin']), createCronJob);
router.put('/cron-jobs/:id', authenticate, authorize(['admin']), updateCronJob);
router.delete('/cron-jobs/:id', authenticate, authorize(['admin']), deleteCronJob);
```

## 4. Dependency Security Audit

Run security audit:

```bash
npm audit
npm audit fix
```

Review and update vulnerable packages.

## 5. Server Security Hardening

### Immediate Actions

1. **Change all passwords:**
   ```bash
   passwd fd
   # Change database passwords in .env
   # Rotate API keys
   ```

2. **Review SSH access:**
   ```bash
   # Check authorized_keys
   cat ~/.ssh/authorized_keys
   
   # Disable password authentication (use keys only)
   # Edit /etc/ssh/sshd_config:
   # PasswordAuthentication no
   ```

3. **Install security tools:**
   ```bash
   sudo apt update
   sudo apt install fail2ban rkhunter
   sudo rkhunter --update
   sudo rkhunter --check
   ```

4. **Set up firewall:**
   ```bash
   sudo ufw enable
   sudo ufw allow 22/tcp  # SSH
   sudo ufw allow 80/tcp   # HTTP
   sudo ufw allow 443/tcp  # HTTPS
   sudo ufw status
   ```

5. **Monitor system:**
   ```bash
   # Set up log monitoring
   # Monitor CPU/memory usage
   # Set up alerts
   ```

## Implementation Priority

1. **CRITICAL (Do Immediately):**
   - ✅ Remove malware from server
   - ✅ Clean up .profile
   - ✅ Change passwords
   - ⚠️ Secure cron job command execution

2. **HIGH (Do This Week):**
   - ⚠️ Fix eval() in form-config.service.ts
   - ⚠️ Add authentication to cron job endpoints
   - ⚠️ Run npm audit and fix vulnerabilities

3. **MEDIUM (Do This Month):**
   - 📋 Server hardening
   - 📋 Set up monitoring
   - 📋 Security audit

4. **LOW (Ongoing):**
   - 📋 Regular security reviews
   - 📋 Dependency updates
   - 📋 Security training

---

**Note:** Test all changes in a development environment before deploying to production.

