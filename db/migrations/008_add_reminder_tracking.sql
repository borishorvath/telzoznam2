-- Add reminder tracking columns to user_search table
ALTER TABLE user_search
ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS reminder_count INTEGER DEFAULT 0;

-- Create index for efficient querying of pending reminders
CREATE INDEX IF NOT EXISTS idx_user_search_reminder 
  ON user_search(searched_at, status, reminder_sent_at) 
  WHERE status = 'pending' AND found = true;

-- Add comment explaining the columns
COMMENT ON COLUMN user_search.reminder_sent_at IS 'Timestamp when the abandoned cart reminder email was sent';
COMMENT ON COLUMN user_search.reminder_count IS 'Number of reminder emails sent for this search';
