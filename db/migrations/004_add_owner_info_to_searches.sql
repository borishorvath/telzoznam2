-- Add owner information columns to searches table
ALTER TABLE searches 
ADD COLUMN IF NOT EXISTS first_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS last_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS city VARCHAR(255);

-- Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_searches_first_name ON searches(first_name);
CREATE INDEX IF NOT EXISTS idx_searches_last_name ON searches(last_name);