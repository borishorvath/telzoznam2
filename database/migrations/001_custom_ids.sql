-- Migration to modify user_search table to support custom IDs
-- This should be run in Supabase SQL Editor

-- First, let's see the current table structure
-- You can run this separately to check current state:
-- SELECT column_name, data_type, is_nullable, column_default 
-- FROM information_schema.columns 
-- WHERE table_name = 'user_search' AND table_schema = 'public';

-- Step 1: Drop the default UUID generation (if it exists)
ALTER TABLE user_search 
ALTER COLUMN id DROP DEFAULT;

-- Step 2: Modify the ID column to allow custom text IDs
-- Note: This will only work if the table is empty or you want to truncate it
-- If you have existing data, you might want to add a new column instead

-- Option A: If you want to keep existing data, add a new column
ALTER TABLE user_search 
ADD COLUMN custom_id VARCHAR(20) UNIQUE;

-- Option B: If you want to replace the ID column entirely (truncates table)
-- WARNING: This will delete all existing data!
-- TRUNCATE TABLE user_search;
-- ALTER TABLE user_search ALTER COLUMN id TYPE VARCHAR(20);

-- Step 3: Create an index on the custom_id for better performance
CREATE INDEX IF NOT EXISTS idx_user_search_custom_id ON user_search(custom_id);

-- Step 4: Create a function to generate unique short IDs (optional, for database-level generation)
CREATE OR REPLACE FUNCTION generate_short_id(length INTEGER DEFAULT 6)
RETURNS TEXT AS $$
DECLARE
    chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    result TEXT := '';
    i INTEGER;
BEGIN
    FOR i IN 1..length LOOP
        result := result || substr(chars, floor(random() * length(chars) + 1)::INTEGER, 1);
    END LOOP;
    RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Step 5: Create a function to generate search IDs
CREATE OR REPLACE FUNCTION generate_search_id()
RETURNS TEXT AS $$
BEGIN
    RETURN 'S' || upper(to_base36(extract(epoch from now())::bigint)) || generate_short_id(3);
END;
$$ LANGUAGE plpgsql;

-- Note: PostgreSQL doesn't have built-in to_base36, so here's a simple version
CREATE OR REPLACE FUNCTION to_base36(num BIGINT)
RETURNS TEXT AS $$
DECLARE
    chars TEXT := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    result TEXT := '';
    remainder INTEGER;
BEGIN
    IF num = 0 THEN
        RETURN '0';
    END IF;
    
    WHILE num > 0 LOOP
        remainder := num % 36;
        result := substr(chars, remainder + 1, 1) || result;
        num := num / 36;
    END LOOP;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql;