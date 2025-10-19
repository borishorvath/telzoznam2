-- Refactor settings table to use key-value structure
-- This migration will restructure the settings table to be more flexible

-- First, backup existing data
CREATE TEMP TABLE settings_backup AS
SELECT id, created_at, price, updated_at, admin_email
FROM public.settings;

-- Drop existing columns (except id, created_at, updated_at)
ALTER TABLE public.settings 
DROP COLUMN IF EXISTS price,
DROP COLUMN IF EXISTS admin_email;

-- Add new columns for key-value structure
ALTER TABLE public.settings 
ADD COLUMN setting_key VARCHAR(100) NOT NULL,
ADD COLUMN setting_value TEXT,
ADD CONSTRAINT unique_setting_key UNIQUE (setting_key);

-- Migrate existing data to new structure
-- Insert price setting
INSERT INTO public.settings (setting_key, setting_value, created_at, updated_at)
SELECT 'price', price::TEXT, created_at, updated_at
FROM settings_backup
WHERE price IS NOT NULL;

-- Insert admin_email setting (if exists)
INSERT INTO public.settings (setting_key, setting_value, created_at, updated_at)
SELECT 'admin_email', admin_email, created_at, updated_at
FROM settings_backup
WHERE admin_email IS NOT NULL;

-- If no existing data, insert default price
INSERT INTO public.settings (setting_key, setting_value, created_at, updated_at)
SELECT 'price', '4.90', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM public.settings WHERE setting_key = 'price');

-- Drop the temporary backup table
DROP TABLE settings_backup;

-- Add comment to the table
COMMENT ON TABLE public.settings IS 'Application settings stored as key-value pairs';
COMMENT ON COLUMN public.settings.setting_key IS 'The setting identifier (e.g., price, admin_email)';
COMMENT ON COLUMN public.settings.setting_value IS 'The setting value stored as text';