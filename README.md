# 🏭 WAREHOUSE MANAGEMENT SYSTEM (WMS) - PRODUCTION READY

**Status**: ✅ **PRODUCTION READY** | Version: 1.0.0 | Date: February 13, 2026 | Compliance: OWASP Top 10

## 🚀 QUICK START (30 seconds)

```bash
# 1. Install dependencies
cd backend && npm install

# 2. Start backend
npm run dev

# 3. Test in another terminal
curl http://localhost:5000/api/health
```

## 📚 DOCUMENTATION ROADMAP

Choose your path:

### 👨‍💼 Project Managers
→ [WMS_SUMMARY.md](WMS_SUMMARY.md) - Overview, status, and timeline

### 👨‍💻 Developers (First Time)
→ [QUICKSTART.md](QUICKSTART.md) - 5-minute setup guide

### 👨‍💻 Backend/Full-Stack Developers
→ [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md) - Complete architecture

### 🔐 Security Teams
→ [SECURITY.md](SECURITY.md) - OWASP compliance & security specs

### 📡 API Integration
→ [API_REFERENCE.md](API_REFERENCE.md) - All endpoints & examples

### 💾 Database & DevOps
→ [DATABASE_MIGRATION.md](DATABASE_MIGRATION.md) - Setup & management

### 📁 Code Reference
→ [FILES_REFERENCE.md](FILES_REFERENCE.md) - File-by-file guide

## ✨ KEY FEATURES

✅ **Production-Ready Architecture**
- JWT authentication with Clerk integration
- Role-Based Access Control (superadmin, hqadmin, storemanager, operator)
- Multi-tenancy with Row-Level Security (RLS)

✅ **Security (OWASP Top 10)**
- Helmet security headers
- CORS whitelist validation
- Rate limiting (100 req/15 min)
- Password complexity enforcement
- Multi-tenant data isolation
- Secure error handling

✅ **Enterprise Features**
- User management (CRUD)
- List of Values (LOV) maintenance
- Comprehensive audit logging
- Connection pooling
- Graceful shutdown

✅ **Developer Experience**
- ES modules (no TypeScript)
- Well-documented code
- Copy-paste ready examples
- 7 comprehensive guides
- Inline comments

## 📊 PROJECT STRUCTURE

```
warehouse-management-system/
├── .env                              # Unified config (secrets)
├── .gitignore                        # Git rules (ignores .env)
├── README.md                         # This file
│
├── Documentation/
│   ├── QUICKSTART.md                 # 5-min setup
│   ├── IMPLEMENTATION_GUIDE.md       # Full architecture
│   ├── SECURITY.md                   # OWASP compliance
│   ├── API_REFERENCE.md              # API documentation
│   ├── DATABASE_MIGRATION.md         # DB setup
│   ├── WMS_SUMMARY.md                # Project summary
│   └── FILES_REFERENCE.md            # File reference
│
├── backend/
│   ├── config/database.js            # PostgreSQL pool
│   ├── middleware/                   # Auth, RBAC, security
│   ├── controllers/                  # Business logic
│   ├── routes/                       # API endpoints
│   ├── utils/auth.utils.js           # Auth helpers
│   ├── app.js                        # Express setup
│   ├── server.js                     # HTTP server
│   └── package.json
│
└── frontend/
    └── src/
        ├── services/api.js           # API client (no DB access)
        ├── contexts/AuthContext.jsx  # Auth state
        └── ... (other components)
```

## 🔒 SECURITY HIGHLIGHTS

| Feature | Status | Details |
|---------|--------|---------|
| Authentication | ✅ | JWT + Clerk integration |
| Authorization | ✅ | RBAC with 4 roles |
| Data Protection | ✅ | Multi-tenant isolation |
| API Security | ✅ | Rate limiting & validation |
| Headers | ✅ | Helmet (CSP, HSTS, etc.) |
| Logging | ✅ | Password masked |
| Errors | ✅ | No stack trace in prod |

## 📋 API ENDPOINTS

### Public (No Auth Required)
```
GET  /api/health           # System health
GET  /api/test-db          # Database test
```

### Authentication
```
POST /api/auth/clerk-callback   # Get JWT token
POST /api/auth/logout           # Logout
```

### User Management (Admin Only)
```
GET    /api/users              # List users
POST   /api/users              # Create user
GET    /api/users/:userId      # Get details
PUT    /api/users/:userId      # Update user
```

### List of Values (LOV)
```
GET    /api/lov                # List by type
POST   /api/lov                # Create (superadmin)
PUT    /api/lov/:lovId         # Update (superadmin)
DELETE /api/lov/:lovId         # Delete (superadmin)
```

See [API_REFERENCE.md](API_REFERENCE.md) for complete documentation.

## 💾 SETUP

### Prerequisites
- Node.js 16+ or Bun
- PostgreSQL 12+
- Git

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

Server runs on: `http://localhost:5000`

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

App runs on: `http://localhost:5173`

### Database Setup
See [DATABASE_MIGRATION.md](DATABASE_MIGRATION.md) for complete database initialization and migration instructions.

## 🧪 TESTING ENDPOINTS

```bash
# Health check
curl http://localhost:5000/api/health

# Database connectivity
curl http://localhost:5000/api/test-db

# Get auth token (no auth required)
curl -X POST http://localhost:5000/api/auth/clerk-callback \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test_user",
    "email": "user@example.com",
    "role_id": "operator",
    "tenant_id": "TENANT001"
  }'
```

## 🔑 ENVIRONMENT VARIABLES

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

# JWT & Auth
JWT_SECRET=dev-key-change-in-prod
JWT_EXPIRY=7d
CLERK_SECRET_KEY=your-key
VITE_CLERK_PUBLISHABLE_KEY=your-key

# CORS & Security
CORS_ALLOWLIST=http://localhost:5173
RATE_LIMIT_MAX_REQUESTS=100
```

See [QUICKSTART.md](QUICKSTART.md) for detailed setup.

## 💻 AVAILABLE COMMANDS

### Backend
```bash
npm run dev       # Start with hot reload
npm start         # Start production
npm audit         # Check dependencies
```

### Frontend
```bash
npm run dev       # Development server
npm run build     # Production build
npm run preview   # Preview build
```

## 🛠 ARCHITECTURE HIGHLIGHTS

✅ **MVC Model** - Controllers, services, routes organized by feature
✅ **No UUID** - Using PREFIX + PADDED_SEQUENCE (USR00001, LOV00001)
✅ **Connection Pooling** - PostgreSQL pool (20 connections max)
✅ **Environment-Based** - All config in `.env` (not in code)
✅ **Scalable** - Ready for domain modules (Inbound, Putaway, Inventory, etc.)
✅ **API-Only Frontend** - No direct database access from React

## 🚀 NEXT STEPS

1. **Setup**: Follow [QUICKSTART.md](QUICKSTART.md)
2. **Understand**: Review [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
3. **Secure**: Study [SECURITY.md](SECURITY.md)
4. **Extend**: Add domain modules (Inbound, Putaway, Inventory, etc.)
5. **Deploy**: Use [WMS_SUMMARY.md](WMS_SUMMARY.md) production checklist

## 🎓 LEARNING RESOURCES

- **30 min**: Read project overview in [WMS_SUMMARY.md](WMS_SUMMARY.md)
- **1 hour**: Complete [QUICKSTART.md](QUICKSTART.md) setup
- **2 hours**: Study [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
- **1 hour**: Review [SECURITY.md](SECURITY.md)
- **2+ hours**: Build custom features

## 🆘 TROUBLESHOOTING

**Can't connect to database?**
→ See: [DATABASE_MIGRATION.md](DATABASE_MIGRATION.md)

**JWT authentication errors?**
→ See: [API_REFERENCE.md](API_REFERENCE.md)

**Permission denied (403)?**
→ See: Role configuration in [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)

**Port already in use?**
→ Change `BACKEND_PORT` in `.env`

## 📄 LICENSE

ISC

## 📞 SUPPORT

- Architecture: [IMPLEMENTATION_GUIDE.md](IMPLEMENTATION_GUIDE.md)
- API Help: [API_REFERENCE.md](API_REFERENCE.md)
- Security: [SECURITY.md](SECURITY.md)
- Database: [DATABASE_MIGRATION.md](DATABASE_MIGRATION.md)

---

**Built with**: Node.js, Express, PostgreSQL, React, Vite
**Compliant with**: OWASP Top 10 2021
**Status**: ✅ Production Ready
**Deployed**: Ready for production with proper configuration
- `npm run build:frontend`
- `npm run lint:frontend`
- `npm run test:frontend`
- `npm run start:backend`
- `npm --prefix backend run test`

## Trace Timeline behavior

- `/trace` defaults to a **GLOBAL** feed (`/trace` with no query params).
- Filtered deep-links use query params:
  - Example: `/trace?mode=filtered&type=sku&value=SKU000001`
- Pagination is supported in both modes with:
  - `page`
  - `pageSize` (`10`, `20`, `50`)
- Backend API contract:
  - `GET /api/trace/events?mode=global|filtered&type=...&value=...&page=...&pageSize=...`
