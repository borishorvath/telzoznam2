# Abandoned Order Reminder Feature - Implementation Summary

## ✅ What Has Been Implemented

### 1. **Email Template** (`lib/email.ts`)
- New `sendAbandonedOrderEmail()` function
- Bilingual support (English and Slovak)
- Professional HTML email with:
  - Phone number reminder
  - "Owner found" confirmation
  - Clear call-to-action button
  - Price display (€4.90)
  - 24-hour expiry warning
  - Recovery link

### 2. **Database Changes** (`db/migrations/008_add_reminder_tracking.sql`)
- Added `reminder_sent_at` column
- Added `reminder_count` column
- Created index for efficient querying
- Tracks when and how many reminders were sent

### 3. **Cron Job** (`app/api/cron/abandoned-orders/route.ts`)
- Automated background job
- Runs every 5 minutes
- Finds abandoned orders (10+ minutes old, unpaid, owner found)
- Sends reminder emails automatically
- Updates database tracking
- Returns detailed results

### 4. **Recovery System** (`app/api/lookup/recover/route.ts`)
- API endpoint to retrieve abandoned order details
- Validates search is still valid (< 24 hours)
- Prevents recovery of already-paid orders
- Returns phone number and email for pre-filling

### 5. **Frontend Recovery** (`app/page.tsx`)
- Detects `?recover=<searchId>` URL parameter
- Automatically pre-fills form fields
- Proceeds directly to payment dialog
- Seamless user experience

### 6. **Configuration** (`vercel.json`)
- Cron schedule configured for Vercel
- Runs every 5 minutes
- Can be customized as needed

## 📋 Setup Instructions

### Step 1: Apply Database Migration
```bash
# Option A: Using the provided script
node apply-abandoned-orders-migration.js

# Option B: Manual SQL execution
# Open Supabase SQL Editor and run:
# db/migrations/008_add_reminder_tracking.sql
```

### Step 2: Configure Environment Variables
Add to your `.env.local`:
```env
# Optional but recommended - secures the cron endpoint
CRON_SECRET=your-random-secret-here

# Required for recovery links
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

### Step 3: Deploy Application
```bash
# Push changes to your repository
git add .
git commit -m "Add abandoned order reminder system"
git push

# Vercel will automatically deploy with cron configured
```

### Step 4: Verify Cron Job

**IMPORTANT**: Vercel cron jobs require a **Pro plan** ($20/month). 

**If you don't have Vercel Pro:**
- See [`CRON_ALTERNATIVES.md`](file://c:\_biznis\telzoznam\CRON_ALTERNATIVES.md) for **FREE alternatives**
- **Recommended**: Use [cron-job.org](https://cron-job.org) (completely free, 5-minute setup)
- Or use GitHub Actions, EasyCron, or other free services

**If you have Vercel Pro:**
After deployment, check Vercel dashboard:
- Go to your project → Settings → Cron Jobs
- Verify `/api/cron/abandoned-orders` is listed
- Check schedule is set to `*/5 * * * *` (every 5 minutes)

**Note**: Cron jobs only appear after a successful **production** deployment (not preview).

## 🧪 Testing

### Test the Recovery Flow
1. Create a test search without completing payment
2. Wait 10 minutes (or manually trigger cron)
3. Check email for reminder
4. Click the recovery link
5. Verify form is pre-filled and payment dialog appears

### Manual Cron Trigger
```bash
# Test the cron endpoint directly
curl https://your-domain.com/api/cron/abandoned-orders

# With auth (if CRON_SECRET is set)
curl -H "Authorization: Bearer your-cron-secret" \
     https://your-domain.com/api/cron/abandoned-orders
```

### Check Database
```sql
-- View pending reminders
SELECT id, phone_number, email, searched_at, reminder_sent_at
FROM user_search
WHERE status = 'pending' AND found = true
ORDER BY searched_at DESC;

-- Check reminder statistics
SELECT 
  COUNT(*) as total_reminders,
  COUNT(*) FILTER (WHERE status = 'paid') as converted
FROM user_search
WHERE reminder_sent_at IS NOT NULL;
```

## 📊 How It Works - Step by Step

### User Abandons Order
1. User searches for phone: `+421905123456`
2. System finds owner info → creates `user_search` record
3. Status = "pending", found = true
4. User closes browser without paying

### Cron Job Runs (Every 5 Minutes)
1. Finds searches where:
   - `searched_at` > 10 minutes ago
   - `status` = 'pending'
   - `found` = true
   - `reminder_sent_at` IS NULL
   - `searched_at` < 24 hours ago

2. For each abandoned order:
   - Sends email with recovery link
   - Updates `reminder_sent_at` = NOW()
   - Updates `reminder_count` = 1

### User Receives Email
Email contains:
- Reminder about their search
- Phone number they looked up
- Confirmation that owner was found
- **Recovery Link**: `https://yourdomain.com?recover=abc-123-def`
- Price and 24-hour expiry notice

### User Clicks Recovery Link
1. Browser opens: `https://yourdomain.com?recover=abc-123-def`
2. Frontend detects `recover` parameter
3. Calls `/api/lookup/recover?id=abc-123-def`
4. API returns phone number and email
5. Form pre-fills automatically
6. "Searching Database" dialog appears briefly
7. "Payment Instructions" dialog opens
8. User can now complete payment

## 🔒 Security Considerations

### Cron Endpoint Protection
```typescript
// Optional: Verify requests are from your cron service
const authHeader = request.headers.get('authorization')
const cronSecret = process.env.CRON_SECRET

if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

### Recovery Link Validation
- Links expire after 24 hours
- Cannot recover already-paid orders
- Validates search exists and belongs to user

## 📈 Monitoring & Analytics

### Track Reminder Effectiveness
```sql
-- Conversion rate after reminder
SELECT 
  COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL) as total_reminders,
  COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL AND status = 'paid') as paid_after_reminder,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL AND status = 'paid') /
    NULLIF(COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL), 0),
    2
  ) as conversion_rate_percent
FROM user_search
WHERE found = true AND searched_at > NOW() - INTERVAL '30 days';
```

### Monitor Cron Job Health
Check Vercel logs for:
- Successful email sends
- Failed deliveries
- Processing time
- Error rates

## 🚀 Future Enhancements

### Possible Improvements
1. **Multiple Reminders**: Send 2nd reminder after 1 hour, 3rd after 24 hours
2. **A/B Testing**: Test different email templates
3. **Discount Codes**: Offer 10% off in reminder
4. **SMS Reminders**: Higher open rate than email
5. **Analytics Dashboard**: Visual metrics for abandoned orders
6. **Personalization**: Use first name if available
7. **Time-Based Urgency**: "Only X hours left!"

### Code for Multiple Reminders
```typescript
// In cron job, modify query:
.is('reminder_sent_at', null)
// Change to:
.or('reminder_count.eq.0,and(reminder_count.eq.1,reminder_sent_at.lt.' + oneHourAgo + ')')
```

## 📝 Files Modified/Created

### Modified Files
- `lib/email.ts` - Added abandoned order email function
- `app/page.tsx` - Added recovery flow logic

### New Files
- `db/migrations/008_add_reminder_tracking.sql` - Database schema
- `app/api/cron/abandoned-orders/route.ts` - Cron job
- `app/api/lookup/recover/route.ts` - Recovery endpoint
- `vercel.json` - Cron configuration
- `ABANDONED_ORDERS.md` - Documentation
- `apply-abandoned-orders-migration.js` - Migration script
- `IMPLEMENTATION_SUMMARY.md` - This file

## ✅ Checklist

- [ ] Apply database migration
- [ ] Add environment variables
- [ ] Deploy to production
- [ ] Verify cron job is running
- [ ] Test recovery flow
- [ ] Monitor first few emails
- [ ] Check conversion metrics after 1 week

## 🆘 Troubleshooting

### Emails Not Sending
1. Check `RESEND_API_KEY` is configured
2. Verify `RESEND_FROM_EMAIL` is set
3. Check Resend dashboard for delivery logs
4. Look at server logs for errors

### Cron Not Running
1. Verify `vercel.json` is deployed
2. Check Vercel dashboard → Cron Jobs
3. Ensure app is on a paid Vercel plan (cron requires Pro)
4. Check logs in Vercel dashboard

### Recovery Links Not Working
1. Verify `NEXT_PUBLIC_BASE_URL` is set correctly
2. Check `/api/lookup/recover` endpoint is deployed
3. Test recovery endpoint manually
4. Check browser console for errors

### Database Queries Slow
1. Verify index was created: `idx_user_search_reminder`
2. Run `EXPLAIN ANALYZE` on query
3. Consider adding composite index if needed

## 📞 Support

For issues or questions:
1. Check `ABANDONED_ORDERS.md` for detailed documentation
2. Review server logs in Vercel dashboard
3. Check Supabase logs for database errors
4. Test each component independently

---

**Implementation Date**: 2025-10-10  
**Version**: 1.0  
**Status**: ✅ Ready for Production
