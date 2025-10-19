-- Add order_number column to user_search table
-- Run this in Supabase SQL Editor

-- Add the order_number column
ALTER TABLE public.user_search 
ADD COLUMN order_number character varying(10) NULL;

-- Create an index for better performance
CREATE INDEX IF NOT EXISTS idx_user_search_order_number 
ON public.user_search USING btree (order_number) 
TABLESPACE pg_default;

-- Optional: Update existing records with generated order numbers
-- This will give existing records a proper order number
UPDATE public.user_search 
SET order_number = UPPER(SUBSTRING(MD5(id::text || searched_at::text), 1, 6))
WHERE order_number IS NULL;

-- Add a comment to document the column
COMMENT ON COLUMN public.user_search.order_number IS 'Short unique order identifier (6 characters)';

-- Verify the changes
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'user_search' AND table_schema = 'public'
ORDER BY ordinal_position;