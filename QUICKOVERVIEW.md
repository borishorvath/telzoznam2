you are professional web developer with 20+ years of experience. i am building the page https://v0-telephone-number-lookup.vercel.app/, it is very simple service, where user adds tel number, and our systems finds out, who is owner of that tel number (first_name, last_name). the result, after user will pay, will be send to user email. i am planning to use db supabase (there will be cca 2 000 000 numbers, i dont know if supabase is suitable for this) and stripe for paying. i need from you to create complete setup for my AI coding agent (windsurf), to build real app.
Flow of the app:
1.       On homepage, user enters the tel number, and email, where he gets answer
2.       Next our system will try to find the tel number in db (supabase)
3.       After succesful find, user will prompt to pay
a.       User will not be able to enter/find another tel number until he payis. Wait for 15 minuts, then kill the session, and alow to find another tel number
4.       After succesful pay, user will get email with nama of the tel number
What i need:
1.       For all user sets a cookie on their machines
a.       Store date/time of visit
b.       Store searched tel number
c.       Store date/time of paying
2.       Complete connection to supabase
3.       Complete connection to stripe
4.       Admin section, see for more info https://v0-telephone-number-lookup.vercel.app/
Add all other necesery items/features, to build professional app

## Progress Update

The initial setup has been completed with the following components:

1. Database schema has been defined with a [contacts](file:///e:/biznis/telzoznam/components/ui/combobox.tsx#L45-L45) table containing:
   - `id` (BIGINT, PRIMARY KEY)
   - `phone_contact` (BIGINT)
   - `first_name` (TEXT)
   - `last_name` (TEXT)
   - `city` (TEXT)

2. API routes have been created:
   - Health check route at `/api/health/supabase`
   - Lookup route at `/api/lookup`

3. Supporting libraries have been implemented:
   - Session management for tracking user searches
   - Validation for phone numbers and email addresses

4. Database migration scripts have been created for easy setup

Next steps include implementing the payment system with Stripe, email delivery, and the admin dashboard.