# Warehouse Management System (WMS)
## Production-Ready Implementation Guide

---

## PROJECT STRUCTURE

```
warehouse-management-system/
├── .env                          # Unified environment variables
├── .gitignore                    # Git ignore rules
├── backend/
│   ├── config/
│   │   └── database.js           # PostgreSQL connection pool
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification
│   │   ├── rbacMiddleware.js      # Role-based access control
│   │   └── securityMiddleware.js  # Helmet, CORS, rate limiting
│   ├── controllers/
│   │   ├── health.controller.js   # Health & DB test endpoints
│   │   ├── auth.controller.js     # Clerk auth callback
│   │   ├── user.controller.js     # User management CRUD
│   │   ├── lov.controller.js      # List of Values maintenance
│   │   └── [domain].controller.js # Domain-specific controllers
│   ├── routes/
│   │   ├── health.routes.js       # Health check routes
│   │   ├── auth.routes.js         # Authentication routes
│   │   ├── user.routes.js         # User management routes
│   │   ├── lov.routes.js          # LoV maintenance routes
│   │   └── v1/
│   │       ├── index.js           # Main API router
│   │       └── [domain].routes.js # Domain-specific routes
│   ├── services/
│   │   └── [domain].service.js    # Business logic
│   ├── utils/
│   │   └── auth.utils.js          # Auth utilities
│   ├── app.js                     # Express app setup
│   └── server.js                  # Server startup
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── hooks/
    │   ├── services/              # API client (no DB access)
    │   └── App.jsx
    └── .env                       # Frontend-only env vars
```

---

## ARCHITECTURE PRINCIPLES

### 1. RBAC (Role-Based Access Control)
- **Roles**: superadmin, hqadmin, storemanager, operator
- **Enforcement**: RBAC middleware on all protected routes
- **Storage**: Encoded in JWT token
- **Access Level**: Extracted from request context

### 2. Multi-Tenancy & RLS
- **Tenant ID**: Extracted from JWT & stored in `req.context.tenant_id`
- **Row-Level Security**: All queries include where `tenant_id = ?`
- **Isolation**: Complete data separation between tenants

### 3. ID Generation (No UUID)
- **Format**: PREFIX + PADDED_SEQUENCE
- **Examples**: 
  - Users: USR00001, USR00002
  - Warehouses: WHS00001
  - LOV: LOV00001
- **Implementation**: Database sequence with padding

### 4. Security (OWASP)
- ✅ Helmet security headers
- ✅ CORS whitelist validation
- ✅ Rate limiting (100 req/15 min)
- ✅ JWT token-based auth
- ✅ Password complexity enforcement
- ✅ Input sanitization
- ✅ Password masking in logs
- ✅ No stack trace in production
- ✅ Secure error responses

---

## API ENDPOINTS

### Health & System
```
GET  /api/health            # System health check
GET  /api/test-db           # Database connection test
```

### Authentication
```
POST /api/auth/clerk-callback   # Clerk auth response handler
POST /api/auth/logout           # User logout
```

### User Management
```
GET    /api/users              # List all users (admin only)
POST   /api/users              # Create user (admin only)
GET    /api/users/:userId      # Get user details (admin only)
PUT    /api/users/:userId      # Update user (admin only)
```

### List of Values (LOV)
```
GET    /api/lov                # List LOV by type
POST   /api/lov                # Create LOV (superadmin only)
PUT    /api/lov/:lovId         # Update LOV (superadmin only)
DELETE /api/lov/:lovId         # Delete LOV (superadmin only)
```

---

## AUTHENTICATION FLOW

### 1. Frontend Login via Clerk
```javascript
// Frontend initiates Clerk authentication
const { signIn } = useClerk();
```

### 2. Backend Clerk Callback
```
POST /api/auth/clerk-callback
{
  "user_id": "clerk_user_123",
  "email": "user@example.com",
  "role_id": "operator",
  "tenant_id": "TENANT001"
}
```

### 3. JWT Response
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "user_id": "USR00001",
      "email": "user@example.com",
      "role_id": "operator",
      "tenant_id": "TENANT001"
    }
  }
}
```

### 4. Request with JWT
```
Authorization: Bearer <JWT_TOKEN>
```

### 5. JWT Verification
- Decoded in `authMiddleware.js`
- Context injected into `req.context`
- Tenant ID available application-wide

---

## PASSWORD COMPLEXITY

**Requirements**:
- Minimum 8 characters
- At least 1 uppercase letter (A-Z)
- At least 1 lowercase letter (a-z)
- At least 1 number (0-9)
- At least 1 special character (@$!%*?&)

**Example Valid**: `Warehouse@2024`
**Example Invalid**: `password123`

---

## ENVIRONMENT VARIABLES (.env)

```env
# Database
PGHOST=localhost
PGPORT=5432
PGDATABASE=wms
PGUSER=postgres
PGPASSWORD=qwe123

# Server
NODE_ENV=development
BACKEND_PORT=5000
FRONTEND_PORT=5173

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRY=7d

# Clerk
CLERK_SECRET_KEY=your-clerk-secret-key
VITE_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key

# CORS
CORS_ALLOWLIST=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=debug

# Deployment
API_BASE_URL=http://localhost:5000
```

---

## SECURITY LOGGING

### Logged Information (Safe)
- Email addresses
- User IDs
- Tenant IDs
- Timestamps
- Action types

### Masked Information (Safe)
- Passwords: `***` (first 3 chars)
- API Keys: `***`
- Personal data: Partial

### Never Logged
- Full passwords
- Full API keys
- Credit cards
- Personal healthcare data

**Example Log Entry**:
```json
{
  "timestamp": "2026-02-13T10:30:45Z",
  "event": "USER_LOGIN",
  "user_id": "USR00001",
  "email": "user@example.com",
  "tenant_id": "TENANT001",
  "status": "success"
}
```

---

## INSTALLATION & SETUP

### 1. Prerequisites
- Node.js 16+ or Bun
- PostgreSQL 12+
- Git

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev
```

**Installed Dependencies**:
- `express` - Web framework
- `pg` - PostgreSQL driver
- `jsonwebtoken` - JWT handling
- `helmet` - Security headers
- `cors` - CORS handling
- `express-rate-limit` - Rate limiting
- `dotenv` - Environment variables

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Database Setup
```bash
# Connect to PostgreSQL
psql -U postgres -h localhost -d wms

# Run migrations (from db/ folder)
\i db/wms_postgres_schema_public.sql
```

### 5. Verify Installation
```bash
# Health check
curl http://localhost:5000/api/health

# Database test
curl http://localhost:5000/api/test-db
```

---

## MIDDLEWARE STACK

### Applied Order
1. Security Headers (Helmet)
2. CORS Validation
3. JSON Parser
4. Rate Limiter
5. **Route Handler**
6. Error Handler

### Auth Middleware
- Applied to: `/api/users`, `/api/lov`, domain routes
- Verifies JWT token
- Extracts user context
- Returns 401 if invalid

### RBAC Middleware
- Applied after auth
- Checks role_id against allowed roles
- Returns 403 if unauthorized

---

## ERROR HANDLING

### Response Format
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message"
  }
}
```

### Common Error Codes
| Code | Status | Message |
|------|--------|---------|
| UNAUTHORIZED | 401 | No token provided |
| INVALID_TOKEN | 401 | Invalid or expired token |
| FORBIDDEN | 403 | Access denied |
| INVALID_PASSWORD | 400 | Password doesn't meet complexity |
| DATABASE_CONNECTION_FAILED | 503 | Cannot connect to DB |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |

---

## PAGINATION

**Query Parameters**:
- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 20)

**Response Format**:
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 100
  }
}
```

---

## DEVELOPMENT TIPS

### 1. Testing Endpoints
```bash
# Health check (no auth required)
curl http://localhost:5000/api/health

# Database test (no auth required)
curl http://localhost:5000/api/test-db

# List users (requires JWT)
curl -H "Authorization: Bearer <JWT_TOKEN>" \
  http://localhost:5000/api/users

# List LOV
curl -H "Authorization: Bearer <JWT_TOKEN>" \
  "http://localhost:5000/api/lov?type=USER_ROLE"
```

### 2. JWT Debugging
Use [jwt.io](https://jwt.io) to decode JWT tokens and verify claims.

### 3. Database Debugging
```bash
psql -U postgres -h localhost -d wms
SELECT * FROM users WHERE tenant_id = 'TENANT001';
```

### 4. Logs Location
- Console: Terminal output
- Files: `logs/` directory (create if needed)

---

## PRODUCTION CHECKLIST

Before deploying to production:

- [ ] Update `.env` with production values
- [ ] Change `JWT_SECRET` to strong random key
- [ ] Set `NODE_ENV=production`
- [ ] Configure CORS allowlist
- [ ] Enable HTTPS/TLS
- [ ] Set up database backups
- [ ] Configure WAF (Web Application Firewall)
- [ ] Enable audit logging
- [ ] Set up monitoring & alerts
- [ ] Review security headers
- [ ] Test rate limiting
- [ ] Verify password policies
- [ ] Test multi-tenant isolation
- [ ] Run security scan

---

## TROUBLESHOOTING

### Database Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:5432

Solution:
1. Verify PostgreSQL is running
2. Check PGHOST, PGPORT, PGUSER, PGPASSWORD in .env
3. Ensure database exists: CREATE DATABASE wms;
```

### Token Invalid
```
Error: INVALID_TOKEN

Solution:
1. Verify JWT_SECRET in .env
2. Check token not expired
3. Ensure Authorization header format: "Bearer <token>"
```

### CORS Error
```
Error: CORS policy blocked request

Solution:
1. Add frontend URL to CORS_ALLOWLIST in .env
2. Verify origin header sent by browser
3. Check CORS middleware is applied first
```

### Rate Limit Exceeded
```
Error: Too many requests

Solution:
1. Wait 15 minutes for rate limit window to reset
2. Adjust RATE_LIMIT_MAX_REQUESTS in .env if needed
3. Implement request caching on frontend
```

---

## NEXT STEPS

### Phase 2 - Domain Modules
- [ ] Inbound Management (GRN, ASN)
- [ ] Putaway Tasks
- [ ] Inventory Management
- [ ] Picking & Packing
- [ ] Shipping & Trace

### Phase 3 - Advanced Features
- [ ] Real-time notifications
- [ ] Mobile app support
- [ ] Advanced reporting
- [ ] Integration APIs
- [ ] Machine learning predictions

### Phase 4 - Operations
- [ ] Performance optimization
- [ ] CDN integration
- [ ] Disaster recovery
- [ ] Blockchain traceability
- [ ] IoT device integration

---

## SUPPORT & DOCUMENTATION

For detailed API documentation, see: `backend/docs/openapi.yaml`

For architecture questions, refer to this implementation guide.

---

**Last Updated**: February 13, 2026
**Version**: 1.0.0
**Status**: Production-Ready
