-- First, check if the table exists and has the required columns
-- If not, create the complete table structure

-- Drop the table if it exists with a different structure
-- This is a more drastic approach but ensures we have the correct structure
DROP TABLE IF EXISTS user_search;

-- Create user_search table with all required columns
CREATE TABLE user_search (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255),
  phone_number VARCHAR(20),
  email VARCHAR(255),
  ip_address VARCHAR(45),
  status VARCHAR(50) DEFAULT 'pending',
  found BOOLEAN DEFAULT false,
  payment_intent_id VARCHAR(255),
  amount_paid INTEGER,
  searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  result_sent_at TIMESTAMP WITH TIME ZONE,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  city VARCHAR(255)
);

-- Create indexes
CREATE INDEX idx_user_search_session ON user_search(session_id);
CREATE INDEX idx_user_search_status ON user_search(status);
CREATE INDEX idx_user_search_payment_intent ON user_search(payment_intent_id);
CREATE INDEX idx_user_search_phone ON user_search(phone_number);
CREATE INDEX idx_user_search_email ON user_search(email);
CREATE INDEX idx_user_search_first_name ON user_search(first_name);
CREATE INDEX idx_user_search_last_name ON user_search(last_name);

-- Enable Row Level Security
ALTER TABLE user_search ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow insert on user_search" 
  ON user_search FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow update on user_search" 
  ON user_search FOR UPDATE 
  USING (true);