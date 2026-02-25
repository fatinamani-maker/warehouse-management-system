-- Migration: Add first_name and last_name columns to users table
-- Date: 2026-02-13
-- Purpose: Support user registration with names (password_hash added in 20260212)
-- NOTE: password_hash column was already added in 20260212_001_add_password_to_users.sql

ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS first_name VARCHAR(100) NULL,
ADD COLUMN IF NOT EXISTS last_name VARCHAR(100) NULL;

