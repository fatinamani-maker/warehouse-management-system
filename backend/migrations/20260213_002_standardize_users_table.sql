-- =====================================================
-- Migration: Standardize public.users table structure
-- Date: 2026-02-13
-- Purpose: Clean up users table columns and add proper constraints
-- =====================================================

BEGIN;

-- =====================================================
-- 1. DROP user_name COLUMN (if exists)
-- =====================================================
ALTER TABLE IF EXISTS public.users
DROP COLUMN IF EXISTS user_name CASCADE;

-- =====================================================
-- 2. ADD first_name AND last_name COLUMNS (if missing)
-- =====================================================
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS first_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);

-- =====================================================
-- 3. SET DEFAULT VALUES FOR TIMESTAMPS
-- =====================================================
-- Note: These only apply to NEW inserts, existing rows keep their values
ALTER TABLE public.users
ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;

-- =====================================================
-- 4. ADD PRIMARY KEY CONSTRAINT (if not exists)
-- =====================================================
-- Check if primary key exists, if not add it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND constraint_type = 'PRIMARY KEY'
  ) THEN
    ALTER TABLE public.users ADD PRIMARY KEY (user_id);
  END IF;
END $$;

-- =====================================================
-- 5. ADD UNIQUE CONSTRAINT FOR email (if not exists)
-- =====================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND constraint_type = 'UNIQUE'
    AND constraint_name = 'users_email_unique'
  ) THEN
    ALTER TABLE public.users ADD CONSTRAINT users_email_unique UNIQUE (email);
  END IF;
END $$;

-- =====================================================
-- 6. ADD UNIQUE CONSTRAINT FOR clerk_user_id (if not exists)
-- =====================================================
-- This allows NULL values (NULL is not considered equal to other NULLs in UNIQUE constraints)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_schema = 'public' 
    AND table_name = 'users' 
    AND constraint_type = 'UNIQUE'
    AND constraint_name = 'users_clerk_user_id_unique'
  ) THEN
    ALTER TABLE public.users ADD CONSTRAINT users_clerk_user_id_unique UNIQUE (clerk_user_id);
  END IF;
END $$;

-- =====================================================
-- 7. ENSURE is_active COLUMN EXISTS with proper default
-- =====================================================
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

-- =====================================================
-- 8. ENSURE password_hash COLUMN EXISTS
-- =====================================================
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- =====================================================
-- 9. VERIFY TABLE STRUCTURE (display for verification)
-- =====================================================
-- This is informational only and won't be executed by migration runner
-- Run manually to verify: SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' AND table_schema = 'public' ORDER BY ordinal_position;

-- Table structure after migration should be:
-- - user_id (UUID or INT, PRIMARY KEY)
-- - tenant_id (UUID or INT, for multi-tenancy)
-- - clerk_user_id (VARCHAR, UNIQUE, NULLABLE)
-- - email (VARCHAR, UNIQUE, NOT NULL)
-- - first_name (VARCHAR(100), NULLABLE)
-- - last_name (VARCHAR(100), NULLABLE)
-- - is_active (BOOLEAN, DEFAULT TRUE)
-- - password_hash (TEXT, NULLABLE)
-- - created_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
-- - updated_at (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)

COMMIT;
