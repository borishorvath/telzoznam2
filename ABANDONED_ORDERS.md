# Abandoned Order Reminder System

## Overview
This feature sends reminder emails to users who started a phone lookup but didn't complete their payment within 10 minutes.

## How It Works

### 1. User Flow
1. User submits a phone number search
2. System finds the owner information and creates a `user_search` record with status="pending"
3. If user doesn't pay within 10 minutes, they receive a reminder email
4. The email contains a recovery link that pre-fills their search and takes them to the payment page

### 2. Technical Implementation

#### Database Changes
**Migration:** `db/migrations/008_add_reminder_tracking.sql`
- Added `reminder_sent_at` column to track when reminder was sent
- Added `reminder_count` column to track number of reminders sent
- Added index for efficient querying of pending reminders

#### Email Function
**File:** `lib/email.ts`
- New function: `sendAbandonedOrderEmail()`
- Supports both English and Slovak
- Includes recovery link with search ID
- Highlights that owner info was found
- Shows pricing and 24-hour expiry warning

#### Cron Job
**File:** `app/api/cron/abandoned-orders/route.ts`
- Runs every 5 minutes (configured in vercel.json)
- Finds searches that:
  - Were created 10+ minutes ago
  - Have status 'pending' (not paid)
  - Were found (have owner info)
  - Haven't had a reminder sent yet
  - Are less than 24 hours old
- Sends reminder email
- Updates `reminder_sent_at` and `reminder_count`

#### Recovery Endpoint
**File:** `app/api/lookup/recover/route.ts`
- Accepts search ID as parameter
- Validates search is still valid (< 24 hours old)
- Validates search isn't already paid
- Returns phone number and email for pre-filling

#### Frontend Recovery
**File:** `app/page.tsx`
- Checks for `?recover=<searchId>` in URL
- Fetches search details from recovery endpoint
- Pre-fills phone number and email fields
- Automatically proceeds to payment instructions dialog

## Configuration

### Environment Variables
Add these to your `.env` file:

```env
# Cron job security (optional but recommended)
CRON_SECRET=your-random-secret-here

# Base URL for recovery links
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

### Vercel Deployment
The cron job is configured in `vercel.json` to run every 5 minutes. If you need to change the frequency:

```json
{
  "crons": [
    {
      "path": "/api/cron/abandoned-orders",
      "schedule": "*/5 * * * *"  // Every 5 minutes
    }
  ]
}
```

Common schedules:
- Every 5 minutes: `*/5 * * * *`
- Every 10 minutes: `*/10 * * * *`
- Every hour: `0 * * * *`
- Every 2 hours: `0 */2 * * *`

### Manual Testing
You can manually trigger the cron job:

```bash
# Without authentication
curl https://yourdomain.com/api/cron/abandoned-orders

# With authentication (if CRON_SECRET is set)
curl -H "Authorization: Bearer your-cron-secret" \
     https://yourdomain.com/api/cron/abandoned-orders
```

## Database Migration
Run the migration to add the reminder tracking columns:

```sql
-- Apply migration 008
\i db/migrations/008_add_reminder_tracking.sql
```

Or use the apply-migration script:
```bash
node apply-migration.js 008
```

## Email Template Preview

The reminder email includes:
- Friendly reminder that they started but didn't complete
- The phone number they searched for
- Confirmation that owner info was found
- Clear call-to-action button to complete order
- Price display (€4.90)
- 24-hour expiry notice
- Recovery link with pre-filled information

## Recovery Link Format
```
https://yourdomain.com?recover=<uuid-search-id>
```

Example:
```
https://phonefinder.com?recover=550e8400-e29b-41d4-a716-446655440000
```

## Monitoring

### Check Reminder Status
```sql
-- See searches waiting for reminder
SELECT 
  id, 
  phone_number, 
  email, 
  searched_at,
  reminder_sent_at,
  reminder_count
FROM user_search
WHERE status = 'pending' 
  AND found = true
  AND searched_at > NOW() - INTERVAL '24 hours';
```

### Check Reminder Success Rate
```sql
-- Reminder statistics
SELECT 
  COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL) as reminders_sent,
  COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL AND status = 'paid') as converted_after_reminder,
  ROUND(
    COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL AND status = 'paid')::numeric / 
    NULLIF(COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL), 0) * 100, 
    2
  ) as conversion_rate
FROM user_search
WHERE found = true AND searched_at > NOW() - INTERVAL '7 days';
```

## Limitations
- Only one reminder is sent per search
- Recovery links expire after 24 hours
- Already paid orders cannot be recovered
- Cron frequency depends on hosting platform (Vercel: every 5 minutes minimum)

## Future Enhancements
- Multiple reminders (e.g., 10 minutes, 1 hour, 24 hours)
- A/B testing different email templates
- SMS reminders for higher conversion
- Analytics dashboard for abandoned cart metrics
- Personalized discount codes in reminders
