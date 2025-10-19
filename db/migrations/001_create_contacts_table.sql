-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id BIGINT NOT NULL,
  phone_contact BIGINT NULL,
  first_name TEXT NULL,
  last_name TEXT NULL,
  city TEXT NULL,
  CONSTRAINT contacts_pkey PRIMARY KEY (id),
  CONSTRAINT contacts_id_key UNIQUE (id)
);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_contacts_phone ON contacts(phone_contact);

-- Enable Row Level Security
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow public read on contacts for lookup" 
  ON contacts FOR SELECT 
  USING (true);