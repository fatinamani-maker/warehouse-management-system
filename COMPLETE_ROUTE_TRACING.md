# POST /api/auth/register - Complete Route Tracing

## ✅ Route Resolution (Verified)

### Step-by-Step Trace

```
Browser makes request:
  POST http://localhost:5000/api/auth/register

1. Express Server
   │ (backend/src/server.js)
   │
   ├─→ Creates app with createApp()
   │   (backend/src/app.js - Line 47)
   │
   ├─→ App mounts routes:
   │   app.use("/api/auth", authRoutes)
   │   (Line 75 of app.js)
   │
   └─→ authRoutes imported from:
       import authRoutes from "./routes/v1/index.js" (NO - this is v1Routes)
       import authRoutes from "./routes/auth.routes.js" ✅ (YES - Line 8)

2. Auth Routes File
   │ (backend/src/routes/auth.routes.js)
   │
   ├─→ Imports controller:
   │   from "../controllers/auth.controller.js" ✅
   │   (Path resolves to: backend/src/controllers/auth.controller.js)
   │
   ├─→ Defines routes:
   │   router.post("/register", register) ✅
   │   router.post("/login", login)
   │   router.post("/refresh", refreshToken)
   │
   └─→ Combined with /api/auth prefix:
       Full route: POST /api/auth/register ✅

3. Controller Function
   │ (backend/src/controllers/auth.controller.js)
   │
   ├─→ Function: async function register(req, res, next)
   │   (Starts at Line 15)
   │
   ├─→ Imports dependencies:
   │   - query() from ../db/connection.js ✅
   │   - hashPassword() from ../../utils/auth.utils.js ✅
   │   - verifyPassword() from ../../utils/auth.utils.js ✅
   │   - generateToken() from ../../utils/auth.utils.js ✅
   │
   ├─→ Database operations use correct column:
   │   - Line 139: INSERT (password_hash) ✅
   │   - Line 297: SELECT (password_hash) ✅
   │   - Line 343: Check (!user.password_hash) ✅
   │   - Line 362: Verify (user.password_hash) ✅
   │
   └─→ Response: 201 Created with token
```

---

## 🎯 Request Flow with Column Names

### Registration Request

```json
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "first_name": "John",
  "last_name": "Doe",
  "tenant_id": "TNT000001"
}
```

### Processing in register()

```javascript
1. Extract from req.body
   email = "user@example.com"
   password = "SecurePass123!" (plain)
   first_name = "John"
   last_name = "Doe"
   tenant_id = "TNT000001"

2. Validate all fields present ✅

3. Database Query #1: Check duplicate
   SELECT user_id, email FROM public.users 
   WHERE LOWER(email) = LOWER($1) AND tenant_id = $2
   
4. Hash password
   hashedPassword = await hashPassword(password)
   Result: $2a$10$... (bcryptjs hash)

5. Create user_name
   user_name = "John Doe"

6. Database Query #2: INSERT
   INSERT INTO public.users
   (tenant_id, email, password_hash, first_name, last_name, user_name, is_active, created_at, updated_at)
   VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
   
   Parameter mapping:
   $1 = "TNT000001"      (tenant_id)
   $2 = "user@example.com" (email)
   $3 = "$2a$10$..."     (hashedPassword) → password_hash column ✅
   $4 = "John"           (first_name)
   $5 = "Doe"            (last_name)
   $6 = "John Doe"       (user_name)
   $7 = true             (is_active)

7. RETURNING clause gets:
   user_id, email, first_name, last_name, user_name, created_at, tenant_id

8. Generate JWT token
   const token = generateToken(user_id, "user", tenant_id, email)

9. Return 201 response
   {
     "success": true,
     "data": {
       "message": "Registration successful",
       "token": "eyJ...",
       "user": {
         "user_id": 1,
         "email": "user@example.com",
         "first_name": "John",
         "last_name": "Doe",
         "user_name": "John Doe",
         "tenant_id": "TNT000001"
       }
     }
   }
```

---

## 🗂️ File Structure (Active vs Inactive)

### ACTIVE (Used by routes)
```
backend/src/
├── app.js
│   └── imports authRoutes from "./routes/auth.routes.js"
│
├── routes/
│   └── auth.routes.js ✅
│       └── imports { register, login, refreshToken } 
│           from "../controllers/auth.controller.js"
│
├── controllers/
│   └── auth.controller.js ✅ (WITH password_hash)
│       ├── export { register, login, refreshToken }
│       └── Uses password_hash column everywhere
│
└── db/
    └── connection.js ✅
        └── export { pool, query }
```

### INACTIVE (NOT used by auth routes)
```
backend/src/controllers/
└── authController.js ❌ (camelCase - not imported by auth.routes.js)
    └── Contains: getMe, getLov, listUsers, etc.
    └── File exists but NOT used for /api/auth/register

backend/controllers/ (OLD structure)
└── auth.controller.js ❌ (old location - not used)
    └── Contains older functions
    └── File exists but NOT used by routes
```

---

## 🔗 Import Chain (Verified)

### Working Import Chain
```
auth.routes.js (Line 2):
   import { register, login, refreshToken } from "../controllers/auth.controller.js"
                                                    ↓
                                    Resolves to: backend/src/controllers/auth.controller.js
                                                    ↓
                                    File exports: { register, login, refreshToken }
                                                    ↓
                                    register function uses: password_hash ✅
```

### NOT Used Chain (Inactive)
```
authController.js - NOT imported by auth.routes.js
   └── Imports statements point to different service files
   └── Functions: getMe, getLov, listUsers (not register/login)
   └── Would cause different errors if used
```

---

## 🧪 Verification Output

### What We Verified

✅ **File Locations:**
- auth.routes.js exists at: `backend/src/routes/auth.routes.js`
- auth.controller.js exists at: `backend/src/controllers/auth.controller.js`
- authController.js exists (but unused): `backend/src/controllers/authController.js`

✅ **Imports:**
- auth.routes.js imports from correct file: `auth.controller.js` ✅
- Not importing from: `authController.js` ✅
- Correct functions imported: `register, login, refreshToken` ✅

✅ **Database Columns:**
- register INSERT uses: `password_hash` ✅ (Line 139)
- login SELECT uses: `password_hash` ✅ (Line 297)
- login check uses: `user.password_hash` ✅ (Line 343)
- login verify uses: `user.password_hash` ✅ (Line 362)
- No references to non-existent `password` column ✅

✅ **Exports:**
- auth.controller.js exports: `{ register, login, refreshToken }` ✅
- Functions are async and return promises ✅
- Error handling with try/catch ✅

---

## 📋 Complete Dependency Graph

```
Request: POST /api/auth/register
    ↓
server.js (calls createApp())
    ↓
app.js (Line 75: app.use("/api/auth", authRoutes))
    ↓
auth.routes.js (Line 2: import from auth.controller.js)
    ↓
auth.controller.js: register() function
    ├─→ Imports: query from db/connection.js ✅
    ├─→ Imports: hashPassword from utils/auth.utils.js ✅
    ├─→ Imports: verifyPassword from utils/auth.utils.js ✅
    ├─→ Imports: generateToken from utils/auth.utils.js ✅
    ├─→ Query #1: database query() for duplicate check ✅
    ├─→ Hash: bcryptjs hashing ✅
    ├─→ Query #2: database query() for INSERT ✅
    └─→ Response: JSON with token ✅
```

---

## ✅ Final Status

| Component | Location | Status | Column Used |
|-----------|----------|--------|-------------|
| Routes | `src/routes/auth.routes.js` | ✅ Correct | N/A |
| Controller | `src/controllers/auth.controller.js` | ✅ Correct | password_hash |
| DB Connection | `src/db/connection.js` | ✅ Correct | N/A |
| Utilities | `utils/auth.utils.js` | ✅ Correct | N/A |
| authController.js | `src/controllers/authController.js` | ⚪ Exists but unused | N/A |
| Old auth.controller | `controllers/auth.controller.js` | ⚪ Exists but unused | N/A |

---

## 🚀 Ready to Test

The route structure is **100% correct**. If you're still getting 500 errors, it's likely:

1. Database column doesn't exist yet
   ```bash
   psql -U postgres -d wms -c "SELECT column_name FROM information_schema.columns WHERE table_name='users' OR ... ;"
   ```

2. Migrations not run
   ```bash
   psql -U postgres -d wms < backend/migrations/20260212_001_add_password_to_users.sql
   psql -U postgres -d wms < backend/migrations/20260213_add_password_to_users.sql
   ```

3. Missing npm package
   ```bash
   npm list bcryptjs jsonwebtoken
   ```

4. Tenant doesn't exist
   ```bash
   psql -U postgres -d wms -c "SELECT * FROM tenants;"
   ```

5. Check actual console error
   Start backend and look for `[REGISTER:xxx]` logs with error details
