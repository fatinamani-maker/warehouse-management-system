# API SPECIFICATION & REFERENCE

## Base URL
```
Development: http://localhost:5000/api
Production:  https://api.warehouse.yourdomain.com/api/v1
```

---

## Authentication

All endpoints (except `/health`, `/test-db`) require JWT token:

```
Authorization: Bearer <JWT_TOKEN>
```

**Token Claims**:
```json
{
  "user_id": "USR00001",
  "role_id": "operator",
  "tenant_id": "TENANT001",
  "email": "user@example.com",
  "iat": 1707831045,
  "exp": 1708435845
}
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "data": {...},
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 100
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

---

## HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | GET request successful |
| 201 | Created | POST request successful |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal error |
| 503 | Service Unavailable | Database connection failed |

---

## RBAC Roles

| Role | Permissions | Use Case |
|------|-------------|----------|
| `superadmin` | All operations | System administrator |
| `hqadmin` | View, Create, Edit | Headquarters staff |
| `storemanager` | View, Create | Store/warehouse manager |
| `operator` | View | Warehouse operator |

---

## Endpoints

### 1. Health Check

#### GET /health
Check system health

**Auth**: Not required

**Response**:
```json
{
  "success": true,
  "data": {
    "service": "warehouse-management-system",
    "status": "operational",
    "timestamp": "2026-02-13T10:30:00Z",
    "version": "1.0.0"
  }
}
```

---

### 2. Database Test

#### GET /test-db
Test database connection

**Auth**: Not required

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "Database connection successful",
    "timestamp": "2026-02-13T10:30:00.000Z",
    "database": "wms"
  }
}
```

**Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "DATABASE_CONNECTION_FAILED",
    "message": "Unable to connect to database"
  }
}
```

---

### 3. Authentication

#### POST /auth/clerk-callback
Exchange Clerk auth for JWT token

**Auth**: Not required

**Request Body**:
```json
{
  "user_id": "clerk_user_123",
  "email": "user@example.com",
  "role_id": "operator",
  "tenant_id": "TENANT001"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "user_id": "USR00001",
      "email": "user@example.com",
      "role_id": "operator",
      "tenant_id": "TENANT001"
    }
  }
}
```

#### POST /auth/logout
Logout and invalidate token

**Auth**: Required (All roles)

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "Logged out successfully"
  }
}
```

---

### 4. User Management

#### GET /users
List all users (paginated)

**Auth**: Required (superadmin, hqadmin)

**Query Parameters**:
```
page=1&pageSize=20
```

**Response**:
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 0
  }
}
```

#### POST /users
Create new user

**Auth**: Required (superadmin, hqadmin)

**Request Body**:
```json
{
  "email": "newuser@example.com",
  "password": "SecurePass@123",
  "first_name": "John",
  "last_name": "Doe",
  "role_id": "operator"
}
```

**Validation**:
- Email: Valid format
- Password: 8+ chars, uppercase, lowercase, number, special char
- Name: Non-empty string

**Response**:
```json
{
  "success": true,
  "data": {
    "user_id": "USR00001",
    "email": "newuser@example.com",
    "message": "User created successfully"
  }
}
```

#### GET /users/:userId
Get user details

**Auth**: Required (superadmin, hqadmin)

**Response**:
```json
{
  "success": true,
  "data": {
    "user_id": "USR00001",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role_id": "operator",
    "tenant_id": "TENANT001"
  }
}
```

#### PUT /users/:userId
Update user

**Auth**: Required (superadmin, hqadmin)

**Request Body**:
```json
{
  "first_name": "Jane",
  "last_name": "Smith",
  "role_id": "storemanager"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "User updated successfully"
  }
}
```

---

### 5. List of Values (LOV)

#### GET /lov
List LOV by type

**Auth**: Required (superadmin, hqadmin)

**Query Parameters**:
```
type=USER_ROLE&page=1&pageSize=50
```

**LOV Types**:
- `DOCUMENT_TYPE` - Document types (PO, GRN, etc.)
- `WAREHOUSE_TYPE` - Warehouse types
- `USER_ROLE` - User roles
- `STATUS` - Status values

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "LOV_ROLE_001",
      "code": "superadmin",
      "description": "Super Administrator"
    },
    {
      "id": "LOV_ROLE_002",
      "code": "hqadmin",
      "description": "HQ Administrator"
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 50,
    "total": 4
  }
}
```

#### POST /lov
Create new LOV

**Auth**: Required (superadmin)

**Request Body**:
```json
{
  "type": "DOCUMENT_TYPE",
  "code": "SI",
  "description": "Sales Invoice"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "LOV00001",
    "type": "DOCUMENT_TYPE",
    "code": "SI",
    "description": "Sales Invoice"
  }
}
```

#### PUT /lov/:lovId
Update LOV

**Auth**: Required (superadmin)

**Request Body**:
```json
{
  "description": "Updated Description"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "LOV updated successfully"
  }
}
```

#### DELETE /lov/:lovId
Delete LOV (with cancellation reason)

**Auth**: Required (superadmin)

**Request Body**:
```json
{
  "cancellation_reason": "No longer used"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "LOV deleted successfully"
  }
}
```

---

## Error Codes

| Code | Status | Description |
|------|--------|-------------|
| UNAUTHORIZED | 401 | No token provided |
| INVALID_TOKEN | 401 | Invalid/expired token |
| FORBIDDEN | 403 | Insufficient permissions |
| MISSING_AUTH_INFO | 400 | Missing required auth fields |
| INVALID_PASSWORD | 400 | Password doesn't meet complexity |
| DATABASE_CONNECTION_FAILED | 503 | Cannot connect to database |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| INTERNAL_SERVER_ERROR | 500 | Unexpected server error |

---

## Pagination

All list endpoints support pagination:

**Query Parameters**:
- `page` (default: 1) - Page number
- `pageSize` (default: 20) - Items per page

**Response**:
```json
{
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

## Rate Limiting

**Global Limit**: 100 requests per 15 minutes

**Response when exceeded**:
```
HTTP 429 Too Many Requests
```

**Retry-After Header**: Included in response

---

## Field Validation Rules

### User Fields
| Field | Type | Rules | Example |
|-------|------|-------|---------|
| email | string | Valid email format | user@example.com |
| password | string | 8+ chars, mixed case, number, special | Secure@123 |
| first_name | string | 1-50 chars | John |
| last_name | string | 1-50 chars | Doe |
| role_id | string | lowercase, predefined | operator |

### LOV Fields
| Field | Type | Rules | Example |
|-------|------|-------|---------|
| type | string | Predefined type | USER_ROLE |
| code | string | 1-50 chars, uppercase | SUPERADMIN |
| description | string | 1-500 chars | Super Administrator |

---

## Example Requests

### Using cURL

```bash
# Health check
curl http://localhost:5000/api/health

# Get auth token
curl -X POST http://localhost:5000/api/auth/clerk-callback \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "clerk_123",
    "email": "user@example.com",
    "role_id": "operator",
    "tenant_id": "TENANT001"
  }'

# Save token
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# List users
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:5000/api/users

# Create LOV
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "DOCUMENT_TYPE",
    "code": "PO",
    "description": "Purchase Order"
  }' \
  http://localhost:5000/api/lov
```

### Using JavaScript

```javascript
// Get token
const response = await fetch('http://localhost:5000/api/auth/clerk-callback', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    user_id: 'clerk_123',
    email: 'user@example.com',
    role_id: 'operator',
    tenant_id: 'TENANT001'
  })
});

const { data } = await response.json();
const token = data.token;

// List users
const usersResponse = await fetch('http://localhost:5000/api/users', {
  headers: { Authorization: `Bearer ${token}` }
});

const usersData = await usersResponse.json();
console.log(usersData.data);
```

---

## Versioning

Current API Version: **v1**

Future versions will be available at `/api/v2`, `/api/v3`, etc. with backwards compatibility maintained for at least 1 year.

---

**Last Updated**: February 13, 2026
**API Version**: 1.0.0
**Status**: Stable
