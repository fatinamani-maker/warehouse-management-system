# Console Logging Reference - User Registration

## 🔍 What to Look For in Console Logs

When you register a new user, you'll see console logs at each step. This guide shows what you should expect.

---

## ✅ Successful Registration Flow

### Step 1: Route Hit
```
[CREATE USER] Route hit { timestamp: '2026-02-13T10:30:45.123Z' }
```
**What it means**: POST /api/users endpoint is being called
**Action**: Request reached the backend ✅

---

### Step 2: Request Body Received
```
[CREATE USER] Request body received {
  email: 'john@company.com',
  first_name: 'John',
  last_name: 'Doe',
  role_id: 'storemanager',
  tenant_id: 'TEN00001',
  password: '***'
}
```
**What it means**: Backend decoded the JSON request
**What to check**: 
- ✅ Email is correct
- ✅ Names are filled
- ✅ Password shows as `***` (masked for security)

---

### Step 3: Checking for Duplicate User
```
[CREATE USER] Checking if user exists { email: 'john@company.com', tenant_id: 'TEN00001' }
[DATABASE] Query executed { duration: '12ms' }
```
**What it means**: Backend is checking if email already exists
**Action**: Database query executed successfully ✅

---

### Step 4: Hashing Password
```
[CREATE USER] Hashing password { email: 'john@company.com' }
[CREATE USER] Password hashed successfully { email: 'john@company.com' }
```
**What it means**: Password is being encrypted using bcryptjs
**Security note**: Password is NEVER stored in plain text ✅

---

### Step 5: Inserting into Database
```
[CREATE USER] Inserting user into database {
  email: 'john@company.com',
  first_name: 'John',
  last_name: 'Doe',
  role_id: 'storemanager',
  tenant_id: 'TEN00001'
}
```
**What it means**: Backend is about to INSERT the user record
**Action**: This is the critical moment - user will be saved

---

### Step 6: Database Query Executed
```
[DATABASE] Query executed { duration: '23ms' }
```
**What it means**: INSERT query completed successfully
**Duration**: 23ms is fast and normal ✅

---

### Step 7: User Successfully Saved ✅
```
[CREATE USER] User successfully saved to database {
  user_id: 'USR00001',
  email: 'john@company.com',
  tenant_id: 'TEN00001',
  created_at: '2026-02-13T10:30:45.456Z'
}
```
**What it means**: ✅ **USER IS NOW IN DATABASE**
**What to check**:
- ✅ user_id assigned (USR00001, etc.)
- ✅ created_at timestamp present
- ✅ tenant_id confirmed

---

## ❌ Failure Scenarios & What to Look For

### Scenario 1: Missing Required Fields
```
[CREATE USER] Route hit
[CREATE USER] Request body received { email: 'test@...', ... password missing ... }
[CREATE USER] Validation failed - missing fields {
  email: true,
  password: false,  // ← FALSE = MISSING
  first_name: true,
  last_name: true
}
```
**Response**: 400 Bad Request
**Check**: All fields sent (email, password, first_name, last_name)

---

### Scenario 2: Invalid Password
```
[CREATE USER] Route hit
[CREATE USER] Request body received { ... password: '***' }
[CREATE USER] Password validation failed {
  email: 'john@company.com',
  reason: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character'
}
```
**Response**: 400 Bad Request
**Fix**: Use stronger password (8+ chars, mixed case, number, special char)

**Password Requirements**:
- ❌ `password123` - No uppercase, no special char
- ❌ `Password1` - No special character
- ❌ `Pass@` - Too short
- ✅ `SecurePass123!` - Has all requirements

---

### Scenario 3: Duplicate User (Email Already Registered)
```
[CREATE USER] Route hit
[CREATE USER] Request body received { email: 'john@company.com', ... }
[CREATE USER] Checking if user exists { email: 'john@company.com', tenant_id: 'TEN00001' }
[DATABASE] Query executed { duration: '8ms' }
[CREATE USER] User already exists { 
  email: 'john@company.com', 
  tenant_id: 'TEN00001' 
}
```
**Response**: 400 Bad Request
**Message**: "User with this email already exists"
**Fix**: Try with a different email address

---

### Scenario 4: Database Connection Error
```
[CREATE USER] Route hit
[CREATE USER] Request body received { email: 'john@company.com', ... }
[DATABASE ERROR] {
  message: 'connect ECONNREFUSED 127.0.0.1:5432',
  timestamp: '2026-02-13T10:30:45.123Z'
}
[CREATE USER] Error occurred {
  message: 'connect ECONNREFUSED 127.0.0.1:5432',
  code: 'ECONNREFUSED',
  timestamp: '2026-02-13T10:30:45.123Z'
}
```
**Response**: 500 Server Error
**Fix**: Start PostgreSQL database before running backend
```bash
# Windows
pg_ctl -D "C:\Program Files\PostgreSQL\15\data" start

# or just verify database is running
```

---

### Scenario 5: Invalid JWT Token
```
[CREATE USER] Route hit
[CREATE USER] Request body received { ... }
```
*Then stops - no further logs*
**Response**: 401 Unauthorized
**Why**: JWT validation fails in middleware before reaching controller
**Fix**: Use valid JWT token from login

---

### Scenario 6: Missing Authorization Header
```
[CREATE USER] Route hit
[CREATE USER] Request body received { ... }
```
*Then stops*
**Response**: 401 Unauthorized
**Fix**: Add `Authorization: Bearer YOUR_JWT_TOKEN` header

---

## 🔍 Debugging Checklist

### ✅ Before Testing
- [ ] Backend running: `npm run dev`
- [ ] PostgreSQL running
- [ ] Port 5000 accessible
- [ ] Valid JWT token obtained from login
- [ ] Users table created in database

### ✅ Check Console Logs
- [ ] See "Route hit" log first
- [ ] See "Request body received" second
- [ ] See validation logs third
- [ ] See "Inserting user into database" fourth
- [ ] See "User successfully saved" last (on success)

### ✅ If Registration Fails
- [ ] Check response status code (400/401/500)
- [ ] Read error message carefully
- [ ] Look at console logs for exact failure point
- [ ] Verify all required fields sent
- [ ] Verify password meets complexity rules
- [ ] Verify email not already used

### ✅ Verify User in Database
```bash
# In PostgreSQL terminal
SELECT * FROM users WHERE email = 'john@company.com';

# Should show:
# user_id | email | first_name | last_name | password | created_at
# --------|-------|------------|-----------|----------|------------
# 1       | john@...| John | Doe | $2a$10$... | 2026-02-13...
```

**Password field** should show `$2a$10$...` (bcrypt hash), NOT plain text

---

## 📊 Log Timestamps

Each log includes a timestamp. Use these to understand the timing:

```
[CREATE USER] Route hit { timestamp: '2026-02-13T10:30:45.123Z' }     ← T+0ms
[CREATE USER] Request body received { ... }                           ← T+1ms
[CREATE USER] Checking if user exists { ... }                        ← T+2ms
[DATABASE] Query executed { duration: '12ms' }                        ← T+14ms
[CREATE USER] Hashing password { ... }                               ← T+15ms
[CREATE USER] Password hashed successfully { ... }                   ← T+25ms
[CREATE USER] Inserting user into database { ... }                   ← T+26ms
[DATABASE] Query executed { duration: '23ms' }                        ← T+49ms
[CREATE USER] User successfully saved to database { ... }            ← T+50ms
```

**Total time**: ~50ms (from first log to last) ✅

---

## 🚨 Red Flags (What Means Something is Wrong)

### ❌ Red Flag 1: No Console Logs at All
```
[No output]
```
**Meaning**: Request didn't reach backend
**Fix**: 
- Is backend server running?
- Is port 5000 correct?
- Is CORS configured?

---

### ❌ Red Flag 2: Route Hit But Nothing Else
```
[CREATE USER] Route hit { timestamp: '...' }
[No more logs]
```
**Meaning**: Error happened during request parsing
**Fix**: Check JSON format of request body

---

### ❌ Red Flag 3: Logs Stop Before "User successfully saved"
```
[CREATE USER] Inserting user into database { ... }
[No database query log]
```
**Meaning**: Database INSERT failed
**Fixes**:
- Is users table created?
- Is tenant_id valid?
- Are column names correct?

---

### ❌ Red Flag 4: Returns 201 But Console Shows Stub
```
[CREATE USER] Validation passed
...
"message": "User created successfully (stub)"
```
**Meaning**: Old code not updated
**Fix**: Restart backend server (`npm run dev`)

---

## 📚 Complete Console Log Sequence

### Perfect Success (Copy This Pattern)
```
[CREATE USER] Route hit { timestamp: 'TIMESTAMP' }
[CREATE USER] Request body received { email: '...', first_name: '...', last_name: '...', password: '***', role_id: '...', tenant_id: '...' }
[CREATE USER] Checking if user exists { email: '...', tenant_id: '...' }
[DATABASE] Query executed { duration: 'XXms' }
[CREATE USER] Hashing password { email: '...' }
[CREATE USER] Password hashed successfully { email: '...' }
[CREATE USER] Inserting user into database { email: '...', first_name: '...', last_name: '...', role_id: '...', tenant_id: '...' }
[DATABASE] Query executed { duration: 'XXms' }
[CREATE USER] User successfully saved to database { user_id: 'USRXXXXX', email: '...', tenant_id: '...', created_at: 'TIMESTAMP' }
```

**If you see this pattern**: ✅ User is saved to database

---

## 🔧 How to View Console Logs

### Backend Logs (Terminal)
```bash
# Terminal where you ran: npm run dev
# Logs appear directly in terminal
```

### Database Logs
```bash
# PostgreSQL logs (if configured)
# Check PostgreSQL log file or console
```

### If Logs Not Showing
```bash
# Add to your terminal:
NODE_DEBUG=* npm run dev   # Very verbose
NODE_DEBUG=pg npm run dev  # Database only

# Then check output
```

---

## ✅ Summary

1. **Successful registration shows**: "User successfully saved to database" + all 7-8 logs
2. **Failed registration shows**: Failure reason + stops at failure point
3. **Wrong code shows**: "User created successfully (stub)" ← Need to restart backend
4. **Database issue shows**: Stops after "Inserting user into database" + database error log
5. **Auth issue shows**: Stops after "Route hit" + 401 response

**Remember**: If you don't see "User successfully saved to database", the user is NOT in the database.

---

**Last Updated**: February 13, 2026
