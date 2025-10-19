-- Create searches table
CREATE TABLE IF NOT EXISTS searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, paid, completed, expired
  found BOOLEAN DEFAULT false,
  payment_intent_id VARCHAR(255),
  amount_paid INTEGER,
  searched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  paid_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  result_sent_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_searches_session ON searches(session_id);
CREATE INDEX IF NOT EXISTS idx_searches_status ON searches(status);
CREATE INDEX IF NOT EXISTS idx_searches_payment_intent ON searches(payment_intent_id);

-- Enable Row Level Security
ALTER TABLE searches ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow insert on searches" 
  ON searches FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow update on searches" 
  ON searches FOR UPDATE 
  USING (true);