-- Migration: Add password_hash column to users table
-- Date: 2026-02-12

ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS password_hash text;

-- Create index for faster lookups by email
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email) WHERE email IS NOT NULL;

-- Create index for active users
CREATE INDEX IF NOT EXISTS idx_users_is_active ON public.users(is_active);
