# Quick Setup: Free Cron Job with cron-job.org

**Time needed: 5 minutes**  
**Cost: FREE forever**

## Why cron-job.org?

Vercel's built-in crons require a **Pro plan ($20/month)**. Instead, use cron-job.org which is:
- ✅ Completely free
- ✅ Very reliable (99.9% uptime)  
- ✅ Easy to set up
- ✅ Provides execution logs
- ✅ Email alerts on failures

## Step-by-Step Setup

### 1. Deploy Your App to Vercel (if not already)

```bash
git add .
git commit -m "Add abandoned order system"
git push
```

Wait for Vercel to deploy. Get your production URL (e.g., `https://your-app.vercel.app`)

### 2. Sign Up for cron-job.org

1. Go to: https://cron-job.org/en/signup/
2. Create a **free account**
3. Verify your email

### 3. Create Your Cron Job

After logging in:

1. Click **"Create cronjob"** button
2. Fill in the form:

   **Basic Settings:**
   ```
   Title: Abandoned Orders Reminder
   Address (URL): https://your-app.vercel.app/api/cron/abandoned-orders
   ```

   **Schedule:**
   - Select **"Every 5 minutes"** from dropdown
   - Or use custom: `*/5 * * * *`

   **Request Settings:**
   - Request method: `GET`
   - Request timeout: `30` seconds

3. **(Optional) Add Authentication:**
   
   If you set `CRON_SECRET` in your `.env`:
   
   - Click **"Headers"** tab
   - Add header:
     ```
     Name: Authorization
     Value: Bearer your-cron-secret-here
     ```
   
   (Replace `your-cron-secret-here` with your actual secret)

4. Click **"Create cronjob"**

### 4. Enable the Cron Job

- Make sure the toggle switch is **ON** (green)
- The cron will start running immediately

## Verify It's Working

### Option 1: Check cron-job.org Dashboard

1. Go to "Cronjobs" in the menu
2. Click on your "Abandoned Orders Reminder" job
3. Check "Execution log" tab
4. You should see executions every 5 minutes

### Option 2: Check Your Database

```sql
-- Check if reminders are being sent
SELECT 
  id, 
  email, 
  phone_number, 
  searched_at, 
  reminder_sent_at
FROM user_search
WHERE reminder_sent_at IS NOT NULL
ORDER BY reminder_sent_at DESC
LIMIT 10;
```

### Option 3: Manual Test

```bash
# Test the endpoint directly
curl https://your-app.vercel.app/api/cron/abandoned-orders

# Or with auth
curl -H "Authorization: Bearer your-secret" \
     https://your-app.vercel.app/api/cron/abandoned-orders
```

Expected response:
```json
{
  "message": "Abandoned order reminders processed",
  "total": 0,
  "successful": 0,
  "failed": 0
}
```

## Set Up Notifications (Recommended)

Get notified if the cron fails:

1. In cron-job.org, go to your cron job
2. Click **"Notifications"** tab
3. Enable **"Email notification on execution failure"**
4. Set failure threshold (e.g., "Send email after 2 consecutive failures")

## Troubleshooting

### Cron shows as "Failed" in logs

**Check the error message:**
- 401/403: Authentication issue → Check your `CRON_SECRET` header
- 500: Server error → Check your Vercel deployment logs
- Timeout: Increase timeout in cron-job.org settings

### No reminders being sent

1. **Check if there are abandoned orders:**
   ```sql
   SELECT * FROM user_search 
   WHERE status = 'pending' 
     AND found = true 
     AND reminder_sent_at IS NULL
     AND searched_at > NOW() - INTERVAL '24 hours'
     AND searched_at < NOW() - INTERVAL '10 minutes';
   ```

2. **Check Resend email logs:**
   - Go to Resend dashboard
   - Check recent email sends

3. **Check Vercel logs:**
   - Vercel dashboard → Your project → Logs
   - Filter for `/api/cron/abandoned-orders`

### Emails not delivering

1. **Verify Resend API key:**
   ```bash
   # Check environment variable is set
   vercel env ls
   ```

2. **Check Resend dashboard:**
   - Look for bounces or failures
   - Verify sender email is verified

3. **Test email function directly:**
   Create a test endpoint to send one email manually

## Monitoring & Maintenance

### Weekly Check

Every week, check:
- Cron-job.org execution log (should be mostly green/successful)
- Number of reminders sent in database
- Email delivery rate in Resend dashboard

### Monthly Review

Every month, analyze:
```sql
-- Reminder conversion rate
SELECT 
  COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL) as total_reminders,
  COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL AND status = 'paid') as converted,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL AND status = 'paid') /
    NULLIF(COUNT(*) FILTER (WHERE reminder_sent_at IS NOT NULL), 0),
    2
  ) as conversion_rate
FROM user_search
WHERE searched_at > NOW() - INTERVAL '30 days';
```

## Cost Analysis

### Using cron-job.org (FREE)
- **Cost**: $0/month
- **Emails**: ~8,640/month (every 5 min = 288/day)
- **Resend FREE tier**: 3,000 emails/month
- **You'll need**: Resend paid plan if sending >3,000 emails/month

### Using Vercel Pro
- **Cost**: $20/month
- **Includes**: Cron jobs, advanced analytics, better support
- **Worth it if**: You're already using other Pro features

## Need Help?

- **cron-job.org issues**: Check their [documentation](https://cron-job.org/en/documentation/)
- **Email issues**: Check `ABANDONED_ORDERS.md`
- **Code issues**: Check Vercel deployment logs

---

**You're all set! Your abandoned order reminders are now running automatically, completely free! 🎉**
