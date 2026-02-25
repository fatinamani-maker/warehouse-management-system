# DATABASE MIGRATION GUIDE

## Overview
This guide helps you set up and migrate the WMS database from scratch or update existing instances.

---

## Prerequisites

- PostgreSQL 12+ installed
- `psql` command-line tool
- `superuser` or `admin` credentials
- Backend WMS code ready

---

## Step 1: Create Database

```bash
# Connect to PostgreSQL as superuser
psql -U postgres -h localhost

# Create database
CREATE DATABASE wms;

# Create user
CREATE USER wms_user WITH PASSWORD 'secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE wms TO wms_user;
ALTER DATABASE wms OWNER TO wms_user;

# Exit PostgreSQL
\q
```

---

## Step 2: Update .env

```env
PGHOST=localhost
PGPORT=5432
PGDATABASE=wms
PGUSER=wms_user
PGPASSWORD=secure_password
```

---

## Step 3: Run Initial Schema

```bash
# Connect to WMS database
psql -U wms_user -h localhost -d wms

# Create schema files (if not in db/ folder):
```

### Create Tables

```sql
-- Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(20) PRIMARY KEY DEFAULT ('USR' || LPAD(nextval('users_seq')::text, 5, '0')),
  tenant_id VARCHAR(50) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  role_id VARCHAR(50) NOT NULL DEFAULT 'operator',
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(role_id),
  INDEX idx_tenant_id (tenant_id),
  INDEX idx_email (email)
);

CREATE SEQUENCE users_seq START 1;

-- Roles Table (LOV)
CREATE TABLE IF NOT EXISTS roles (
  role_id VARCHAR(50) PRIMARY KEY,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tenants Table
CREATE TABLE IF NOT EXISTS tenants (
  tenant_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LOV Table (List of Values)
CREATE TABLE IF NOT EXISTS lov (
  id VARCHAR(20) PRIMARY KEY DEFAULT ('LOV' || LPAD(nextval('lov_seq')::text, 5, '0')),
  tenant_id VARCHAR(50) NOT NULL,
  type VARCHAR(100) NOT NULL,
  code VARCHAR(50) NOT NULL,
  description VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(tenant_id),
  UNIQUE(tenant_id, type, code),
  INDEX idx_tenant_type (tenant_id, type)
);

CREATE SEQUENCE lov_seq START 1;

-- Audit Log Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  tenant_id VARCHAR(50) NOT NULL,
  user_id VARCHAR(20),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id VARCHAR(100),
  old_values TEXT,
  new_values TEXT,
  status VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(tenant_id),
  INDEX idx_tenant_user (tenant_id, user_id),
  INDEX idx_created_at (created_at)
);
```

---

## Step 4: Insert Initial Data

```sql
-- Insert Default Roles
INSERT INTO roles (role_id, description) VALUES
  ('superadmin', 'Super Administrator'),
  ('hqadmin', 'HQ Administrator'),
  ('storemanager', 'Store Manager'),
  ('operator', 'Warehouse Operator')
ON CONFLICT DO NOTHING;

-- Insert Default Tenant
INSERT INTO tenants (tenant_id, name, status) VALUES
  ('TENANT001', 'Default Tenant', 'ACTIVE')
ON CONFLICT DO NOTHING;

-- Insert Default LOV
INSERT INTO lov (tenant_id, type, code, description) VALUES
  ('TENANT001', 'USER_ROLE', 'superadmin', 'Super Administrator'),
  ('TENANT001', 'USER_ROLE', 'hqadmin', 'HQ Administrator'),
  ('TENANT001', 'USER_ROLE', 'storemanager', 'Store Manager'),
  ('TENANT001', 'USER_ROLE', 'operator', 'Warehouse Operator'),
  ('TENANT001', 'STATUS', 'ACTIVE', 'Active'),
  ('TENANT001', 'STATUS', 'INACTIVE', 'Inactive'),
  ('TENANT001', 'DOCUMENT_TYPE', 'PO', 'Purchase Order'),
  ('TENANT001', 'DOCUMENT_TYPE', 'GRN', 'Goods Receipt Note')
ON CONFLICT DO NOTHING;

-- Insert Admin User (use stronger password in production)
INSERT INTO users (id, tenant_id, email, password_hash, first_name, last_name, role_id) VALUES
  ('USR00001', 'TENANT001', 'admin@warehouse.local', 
   '$2b$10$YourHashedPasswordHere', 'System', 'Admin', 'superadmin')
ON CONFLICT DO NOTHING;
```

---

## Step 5: Verify Schema

```bash
# Connect to database
psql -U wms_user -h localhost -d wms

# List tables
\dt

# Verify users table structure
\d users

# Count records
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM roles;
SELECT COUNT(*) FROM lov;

# Exit
\q
```

---

## Step 6: Test Backend Connection

```bash
# Start backend
npm run dev

# In another terminal, test connection
curl http://localhost:5000/api/test-db

# Expected response:
# {
#   "success": true,
#   "data": {
#     "message": "Database connection successful",
#     "timestamp": "2026-02-13T10:30:00.000Z",
#     "database": "wms"
#   }
# }
```

---

## Backup & Recovery

### Create Backup

```bash
# Full database backup
pg_dump -U wms_user -h localhost -d wms > wms_backup.sql

# With compression
pg_dump -U wms_user -h localhost -d wms | gzip > wms_backup.sql.gz

# Backup with data only
pg_dump -a -U wms_user -h localhost -d wms > wms_data_backup.sql
```

### Restore from Backup

```bash
# Drop and recreate database
psql -U postgres -h localhost
DROP DATABASE wms;
CREATE DATABASE wms;
\q

# Restore
psql -U wms_user -h localhost -d wms < wms_backup.sql

# Or from compressed file
gunzip -c wms_backup.sql.gz | psql -U wms_user -h localhost -d wms
```

---

## Migration Steps for Existing Database

### Migration 1: Add Audit Logging (v1.1)

```sql
-- Add audit columns to existing tables
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_by VARCHAR(20);
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Add audit log table
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  tenant_id VARCHAR(50) NOT NULL,
  user_id VARCHAR(20),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100),
  resource_id VARCHAR(100),
  changes JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tenant_user (tenant_id, user_id)
);
```

---

## Indexes for Performance

```sql
-- Create indexes for faster queries
CREATE INDEX idx_users_tenant_email ON users(tenant_id, email);
CREATE INDEX idx_users_role ON users(role_id);
CREATE INDEX idx_lov_tenant_type ON lov(tenant_id, type);
CREATE INDEX idx_audit_tenant_created ON audit_logs(tenant_id, created_at);

-- Check index usage
SELECT schemaname, tablename, indexname FROM pg_indexes 
WHERE schemaname != 'pg_catalog' AND schemaname != 'information_schema';
```

---

## Connection Pooling (prod)

Update `config/database.js`:

```javascript
const pool = new Pool({
  host: process.env.PGHOST,
  port: process.env.PGPORT,
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  max: 20,                    // Max pool size
  idleTimeoutMillis: 30000,   // Timeout
  connectionTimeoutMillis: 2000,
});
```

---

## Troubleshooting

### Can't Connect to Database

```bash
# Check if PostgreSQL is running
psql -U postgres -h localhost

# Check port
netstat -ano | findstr :5432

# Verify credentials in .env
cat .env | grep PG
```

### Permission Denied

```bash
# Re-grant privileges
psql -U postgres
GRANT ALL PRIVILEGES ON DATABASE wms TO wms_user;
ALTER USER wms_user CREATEDB;
\q
```

### Sequence Conflicts

```bash
# Reset sequences
SELECT setval('users_seq', (SELECT MAX(CAST(SUBSTRING(id, 4) AS INTEGER)) FROM users));
SELECT setval('lov_seq', (SELECT MAX(CAST(SUBSTRING(id, 4) AS INTEGER)) FROM lov));
```

---

## Monitoring

### Check Database Size

```sql
SELECT 
  datname, 
  pg_size_pretty(pg_database_size(datname)) AS size 
FROM pg_database 
WHERE datname = 'wms';
```

### Check Active Connections

```sql
SELECT datname, count(*) 
FROM pg_stat_activity 
GROUP BY datname;
```

### Check Slow Queries

```sql
-- Enable logging (in postgresql.conf)
log_min_duration_statement = 1000  -- Log queries > 1s

-- View logs
SELECT query, mean_exec_time, calls 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;
```

---

## Best Practices

✅ **Always** backup before major changes
✅ **Test** migrations in development first
✅ **Monitor** database performance
✅ **Rotate** passwords regularly
✅ **Update** PostgreSQL security patches
✅ **Archive** old data periodically
✅ **Document** schema changes
✅ **Use** connection pooling

---

**Last Updated**: February 13, 2026
**Version**: 1.0.0
