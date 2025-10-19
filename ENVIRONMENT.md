# Environment Configuration

Set these variables in a local `.env.local` file (not committed) or in Vercel project settings. Your repo ignores `.env*`, so this file documents what you need.

## Supabase
- NEXT_PUBLIC_SUPABASE_URL=<your_supabase_url>
- NEXT_PUBLIC_SUPABASE_ANON_KEY=<your_supabase_anon_key>
- SUPABASE_SERVICE_ROLE_KEY=<your_service_role_key>  # server-side only

## Stripe (placeholders, for later steps)
- NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<your_stripe_pk>
- STRIPE_SECRET_KEY=<your_stripe_sk>
- STRIPE_WEBHOOK_SECRET=<your_stripe_webhook_secret>
- NEXT_PUBLIC_STRIPE_PRICE_ID=<your_price_id>

## Email (for later steps)
- RESEND_API_KEY=<your_resend_api_key>
- FROM_EMAIL=noreply@yourdomain.com

## App Config
- NEXT_PUBLIC_APP_URL=http://localhost:3000
- LOOKUP_PRICE=999
- SESSION_TIMEOUT_MINUTES=15

## Admin/Auth (for later steps)
- ADMIN_SECRET_KEY=<random_long_secret>
- NEXTAUTH_SECRET=<random_long_secret>
- NEXTAUTH_URL=http://localhost:3000

## Rate Limiting
- RATE_LIMIT_MAX_REQUESTS=5
- RATE_LIMIT_WINDOW_MS=900000

Notes:
- Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser. Use it only in server code (route handlers, scripts).
- Public keys (NEXT_PUBLIC_*) are safe for client usage but still keep them in environment configuration, not in code.
