# Route Tracing & Structure Verification

## ✅ Final Verified Structure

### 1. Server Entry Point → Express App
**File:** `backend/src/server.js`
```javascript
// Starts Express server by calling createApp()
import { createApp } from "./app.js";
```

### 2. Express App Configuration
**File:** `backend/src/app.js` (Line 75)
```javascript
app.use("/api/auth", authRoutes);
```
✅ **Authentication routes mounted at `/api/auth` prefix**

### 3. Route Definitions
**File:** `backend/src/routes/auth.routes.js`
```javascript
import express from "express";
import { register, login, refreshToken } from "../controllers/auth.controller.js";

const router = express.Router();

router.post("/register", register);    // → POST /api/auth/register
router.post("/login", login);          // → POST /api/auth/login
router.post("/refresh", refreshToken); // → POST /api/auth/refresh

export default router;
```

✅ **Imports from correct file: `../controllers/auth.controller.js`**
✅ **NOT importing from authController.js (camelCase)**

### 4. Controller Implementation
**File:** `backend/src/controllers/auth.controller.js`
```javascript
async function register(req, res, next) { ... }
async function login(req, res, next) { ... }
async function refreshToken(req, res, next) { ... }

export { register, login, refreshToken };
```

✅ **All three functions defined and exported**
✅ **Uses password_hash column (not password)**

### 5. Database Connection
**File:** `backend/src/db/connection.js`
```javascript
export { pool, query };
```

✅ **Exports query() function for controllers to use**

### 6. Authentication Utilities
**File:** `backend/utils/auth.utils.js`
```javascript
export {
  validatePasswordComplexity,
  hashPassword,
  verifyPassword,
  generateToken,
  maskSensitive,
};
```

✅ **All utilities exported and available**

---

## 📋 Complete Request Flow

```
1. Browser/Frontend
   ↓
   POST http://localhost:5000/api/auth/register
   Body: { email, password, first_name, last_name, tenant_id }
   
2. Express Server (server.js)
   ↓
3. App Instance (app.js)
   ↓
4. Request Router (app.use("/api/auth", authRoutes))
   ↓
5. Auth Routes (auth.routes.js)
   ↓
6. Post Route Handler (router.post("/register", register))
   ↓
7. Register Controller (auth.controller.js → register function)
   ↓
   Steps within register():
   - Validate input fields
   - Check email format
   - Check password complexity
   - Query: SELECT from users (checks for duplicates)
   - Hash password with bcryptjs
   - INSERT into users (with password_hash column)
   - RETURNING user data
   - Generate JWT token
   - Return 201 with user + token
   ↓
8. Response back to browser
   Status: 201 Created
   Body: { success: true, data: { token, user } }
```

---

## 🔍 Verified Files & No Duplicates

**Auth Controllers (TWO with different purposes):**
- ❌ `backend/src/controllers/authController.js` - NOT used for register/login
  - Contains: getMe, getLov, listUsers, createUser, etc.
  - Not used by auth.routes.js
  
- ✅ `backend/src/controllers/auth.controller.js` - USED for register/login
  - Contains: register, login, refreshToken
  - Imported by auth.routes.js

**Important:** The two are different files with different purposes. auth.routes.js correctly uses `auth.controller.js` (with dot notation).

---

## 🗂️ Files Changed Today

| File | Changes | Status |
|------|---------|--------|
| `backend/src/controllers/auth.controller.js` | Fixed password → password_hash in INSERT/SELECT/verify | ✅ CORRECT |
| `backend/src/routes/auth.routes.js` | Imports from correct controller | ✅ CORRECT |
| `backend/src/app.js` | Mounts authRoutes at /api/auth | ✅ CORRECT |
| `backend/migrations/20260212_001_add_password_to_users.sql` | Adds password_hash column | ✅ CORRECT |
| `backend/migrations/20260213_add_password_to_users.sql` | Fixed to NOT add password, only first_name/last_name | ✅ FIXED |
| `backend/src/db/connection.js` | Exports query function | ✅ CORRECT |

---

## 📊 Database Column Mapping

| Table Column | Code Variable | Used In |
|--------|---------|----------|
| `password_hash` | `hashedPassword` | INSERT, SELECT |
| `first_name` | `first_name` | INSERT, SELECT, RETURN |
| `last_name` | `last_name` | INSERT, SELECT, RETURN |
| `user_name` | `user_name` | INSERT (created from first+last) |
| `email` | `email` | INSERT, SELECT |
| `tenant_id` | `tenant_id` | INSERT (required), SELECT (filter) |
| `is_active` | `true` | INSERT (default) |

---

## ✅ Verification Checklist

- [x] auth.routes.js imports from `auth.controller.js` (not authController.js)
- [x] auth.controller.js exports `register` function
- [x] register function uses `password_hash` (not `password`)
- [x] register function uses parameterized queries ($1, $2, etc.)
- [x] register function uses async/await correctly
- [x] register function hashes password with bcryptjs
- [x] register function returns 201 on success
- [x] login function uses `password_hash` from database
- [x] login function uses bcryptjs.compare()
- [x] No duplicate register functions
- [x] Migrations don't conflict (20260212 → 20260213)
- [x] Database connection exports query()
- [x] Error handling is present (try/catch)

---

## 🚀 To Test

### 1. Make sure migrations are run
```bash
psql -U postgres -d wms < backend/migrations/20260212_001_add_password_to_users.sql
psql -U postgres -d wms < backend/migrations/20260213_add_password_to_users.sql
```

### 2. Start backend
```bash
cd backend
npm run dev
```

### 3. Test register endpoint
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "first_name": "Test",
    "last_name": "User",
    "tenant_id": "TENANT001"
  }'
```

### 4. Check console for logs
```
[REGISTER:abc123] Route hit
[REGISTER:abc123] Validating input fields
[REGISTER:abc123] Checking for duplicate email: test@example.com
[REGISTER:abc123] Hashing password with bcrypt
[REGISTER:abc123] Inserting user into database
[REGISTER:abc123] User created successfully: <user_id>
```

### 5. Expected response
```json
{
  "success": true,
  "data": {
    "message": "Registration successful",
    "token": "eyJhbGc...",
    "user": {
      "user_id": 1,
      "email": "test@example.com",
      "first_name": "Test",
      "last_name": "User",
      "user_name": "Test User",
      "tenant_id": "TENANT001"
    }
  }
}
```

Status: **201 Created** ✅

---

## 🐛 If Still Getting 500 Error

1. **Check console logs** - Look for `[REGISTER:...]` messages
2. **Check database connection**:
   ```bash
   psql -U postgres -d wms -c "\d users"
   ```
   Verify columns: `password_hash`, `first_name`, `last_name` exist

3. **Check tenant exists** - If tenant_id is required:
   ```bash
   psql -U postgres -d wms -c "SELECT * FROM tenants WHERE tenant_id = 'TENANT001';"
   ```

4. **Check bcryptjs installed**:
   ```bash
   npm list bcryptjs
   ```

5. **Check jwt installed**:
   ```bash
   npm list jsonwebtoken
   ```

6. **Enable full error logging** - Add to controller:
   ```javascript
   console.error('Stack:', error.stack);
   ```

---

## ✨ Summary

**Structure is CORRECT:**
- ✅ auth.routes.js → auth.controller.js (correct import)
- ✅ register function uses password_hash
- ✅ All utilities properly exported
- ✅ Database migrations correct
- ✅ No duplicate controllers

**What was fixed:**
- ✅ Migration 20260213 now adds first_name/last_name only (not password)
- ✅ Controller uses password_hash everywhere
- ✅ Routes import from correct file

**Status:** 🟢 **READY TO TEST**
