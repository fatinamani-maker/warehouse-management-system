# SECURITY SPECIFICATIONS & OWASP COMPLIANCE

## Overview
This document outlines security measures implemented in the WMS per OWASP standards.

---

## OWASP Top 10 Mitigation

### 1. Injection (SQL, NoSQL, OS)
**Mitigation**:
- ✅ Parameterized queries using `pg` driver
- ✅ Input validation middleware
- ✅ No string concatenation in queries
- ✅ ORM/query builder ready

**Implementation**:
```javascript
// GOOD - Parameterized
const result = await query('SELECT * FROM users WHERE id = $1', [userId]);

// BAD - Never do this
const result = await query(`SELECT * FROM users WHERE id = '${userId}'`);
```

---

### 2. Broken Authentication
**Mitigation**:
- ✅ JWT token-based authentication
- ✅ Token expiration (7 days)
- ✅ Clerk integration for secure login
- ✅ Session validation on every request
- ✅ No password stored in token

**Token Format**:
```javascript
{
  user_id: "USR00001",
  role_id: "operator",
  tenant_id: "TENANT001",
  email: "user@example.com",
  iat: 1707831045,
  exp: 1708435845
}
```

---

### 3. Sensitive Data Exposure
**Mitigation**:
- ✅ HTTPS ready (configure TLS in production)
- ✅ Password masking in logs
- ✅ No personal data in API responses
- ✅ Helmet security headers
- ✅ CORS whitelist validation

**Headers Applied**:
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'
```

---

### 4. XML External Entity (XXE)
**Mitigation**:
- ✅ Only JSON accepted
- ✅ XML parsing disabled
- ✅ Request size limited (10MB)

**Configuration**:
```javascript
app.use(express.json({ limit: '10mb' }));
```

---

### 5. Broken Access Control
**Mitigation**:
- ✅ RBAC middleware enforces role checks
- ✅ Tenant isolation via RLS
- ✅ API routes protected by auth middleware
- ✅ Role-based endpoint access

**Enforcement**:
```javascript
router.get('/', 
  authMiddleware,                           // Auth check
  rbacMiddleware(['superadmin', 'hqadmin']), // Role check
  listUsers
);
```

---

### 6. Security Misconfiguration
**Mitigation**:
- ✅ Security headers via Helmet
- ✅ CORS properly configured
- ✅ No default credentials
- ✅ Environment-based configuration
- ✅ Production mode ready

**Configuration**:
```env
NODE_ENV=production
HELMET_ENABLED=true
CORS_ALLOWLIST=https://yourdomain.com
```

---

### 7. Cross-Site Scripting (XSS)
**Mitigation**:
- ✅ No direct DOM manipulation on frontend
- ✅ React escaping by default
- ✅ Content-Security-Policy header
- ✅ No eval() usage
- ✅ Input sanitization

**Frontend**:
```jsx
// React auto-escapes
const element = <div>{userInput}</div>; // Safe

// Never use dangerouslySetInnerHTML
// <div dangerouslySetInnerHTML={{__html: userInput}} /> // NEVER
```

---

### 8. Insecure Deserialization
**Mitigation**:
- ✅ JSON only (no pickle, serialize)
- ✅ Input validation before processing
- ✅ No eval() or Function() constructor
- ✅ Safe JSON.parse()

---

### 9. Using Components with Known Vulnerabilities
**Mitigation**:
- ✅ Regular npm audit
- ✅ Dependabot enabled
- ✅ Documented dependency versions
- ✅ Approved packages only

**Check**:
```bash
npm audit
npm audit fix
```

---

### 10. Insufficient Logging & Monitoring
**Mitigation**:
- ✅ All auth events logged
- ✅ Failed login attempts logged
- ✅ Unauthorized access logged
- ✅ Error logs with context
- ✅ Password never logged

**Log Levels**:
```
ERROR   - System failures
WARN    - Security events (failed auth, unauthorized access)
INFO    - User actions (login, create, update)
DEBUG   - Detailed trace (only in development)
```

---

## Authentication Security

### Password Policy
```
✅ Minimum 8 characters
✅ Uppercase + Lowercase + Number + Special
✅ No dictionary words
✅ Rate-limited login attempts
✅ Hashed storage (Clerk handles)
```

**Example Valid Password**: `Warehouse@2024`

### Token Security
```
✅ Signed with secret key
✅ Expiration: 7 days
✅ Refresh mechanism ready
✅ Revocation on logout
✅ Not stored in localStorage (consideration)
```

### Session Security
```
✅ HTTPOnly cookies (production recommended)
✅ Secure flag set
✅ SameSite=Strict
✅ CSRF token ready
```

---

## Data Encryption

### In Transit
- HTTPS/TLS (configure in production)
- Secure WebSocket (WSS)

### At Rest
- Database: Configure PG encryption
- Backups: Encrypt storage
- Logs: Rotate & archive

---

## Input Validation

### Implemented Checks
```javascript
// Password complexity
✅ /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/

// Email format
✅ /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// User ID format
✅ /^USR\d{5}$/

// Tenant ID format
✅ /^[A-Z0-9_]{1,50}$/
```

### Sanitization
- Trim whitespace
- Remove special chars where not needed
- Validate data types
- Length checks

---

## Rate Limiting

**Configuration**:
```
Window: 15 minutes (900,000 ms)
Limit: 100 requests per window
Excludes: Health check endpoint
```

**Response on Limit**:
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests, please try again later"
  }
}
```

---

## CORS Configuration

**Whitelist Only**:
```env
CORS_ALLOWLIST=https://yourdomain.com,https://app.yourdomain.com
```

**Credentials**:
```
✅ Allowed: true
✅ Methods: GET, POST, PUT, DELETE
✅ Headers: Content-Type, Authorization
```

---

## Logging Best Practices

### What TO Log
```javascript
{
  timestamp: "2026-02-13T10:30:00Z",
  event: "USER_LOGIN",
  user_id: "USR00001",
  email: "user@example.com",
  tenant_id: "TENANT001",
  status: "success",
  ip_address: "192.168.1.1"
}
```

### What NOT to Log
❌ Full passwords
❌ Full API keys
❌ Credit cards
❌ Personal health info
❌ Stack traces in production

---

## Error Handling

### Production Mode
```javascript
// No stack trace exposed
{
  "success": false,
  "error": {
    "code": "INTERNAL_SERVER_ERROR",
    "message": "An error occurred"
  }
}
```

### Development Mode
```javascript
// Stack trace for debugging
{
  "success": false,
  "error": {
    "code": "DATABASE_ERROR",
    "message": "Connection poolExhausted",
    "stack": "Error: ...\n    at async query..."
  }
}
```

---

## Multi-Tenancy Security

### Tenant Isolation
- ✅ All queries filtered by tenant_id
- ✅ JWT includes tenant_id
- ✅ RLS policies enforce isolation
- ✅ Cross-tenant queries prevented

**Implementation**:
```sql
SELECT * FROM users 
WHERE tenant_id = $1 AND id = $2;
-- Prevents accessing other tenant's users
```

---

## API Key Management

**If Needed**:
```
✅ Rotated monthly
✅ Revoked on employee departure
✅ Scoped to endpoints
✅ Rate limited per key
✅ Logged on usage
```

---

## File Upload Security (Future)

When implementing file uploads:
```
✅ Scan for malware
✅ Validate file type
✅ Limit file size (< 100MB)
✅ Store outside web root
✅ Generate random filename
✅ Set proper permissions
```

---

## Production Deployment

### Pre-Deployment Checklist
```
[ ] Update all secrets in .env
[ ] Enable HTTPS/TLS
[ ] Configure WAF (Web Application Firewall)
[ ] Enable audit logging
[ ] Set NODE_ENV=production
[ ] Run security scan
[ ] Test rate limiting
[ ] Verify CORS allowlist
[ ] Run npm audit
[ ] Setup monitoring
[ ] Configure backups
[ ] Test disaster recovery
```

### Infrastructure Security
```
[ ] VPC for database
[ ] Firewall rules
[ ] VPN access only
[ ] DDoS protection
[ ] SSL/TLS certificates
[ ] Load balancer with WAF
[ ] Log aggregation (ELK, Splunk)
[ ] Alert on suspicious activity
```

---

## Incident Response

### Security Breach Protocol
1. **Immediate**: Disable affected accounts
2. **1 Hour**: Notify affected users
3. **24 Hours**: Forensics & root cause analysis
4. **1 Week**: Publish incident report

### Contact
- Security Team Email: security@yourdomain.com
- Incident Hotline: +1-XXX-XXXX
- Escalation: CTO

---

## Compliance Standards

- ✅ OWASP Top 10
- ✅ GDPR Ready (with proper configuration)
- ✅ SOC 2 Type II (audit trail ready)
- ✅ PCI DSS Ready (when handling payments)

---

## Security Audit

Conduct independent security audit:
```bash
# Dependency audit
npm audit

# SAST scan (local)
# Use: SonarQube, ESLint security plugin

# DAST scan (running app)
# Use: OWASP ZAP, Burp Suite

# Penetration testing
# Annual recommended
```

---

**Last Updated**: February 13, 2026
**Version**: 1.0.0
**Compliance**: OWASP Top 10 2021
