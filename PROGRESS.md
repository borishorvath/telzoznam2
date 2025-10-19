# PROGRESS

Date: 2025-10-07 19:26:09 +02:00

## Step 1: Supabase Integration Scaffold

- Added Supabase clients:
  - `lib/supabase/client.ts`: browser client using `NEXT_PUBLIC_SUPABASE_*` keys.
  - `lib/supabase/server.ts`: server client using anon key, plus `getServiceRoleSupabase()` for admin-only tasks using `SUPABASE_SERVICE_ROLE_KEY`.
- Documented required environment variables in `ENVIRONMENT.md` (since `.env*` is ignored by `.gitignore`).
- Added dependency `@supabase/supabase-js@^2.45.0` to `package.json`.

## Step 2: Database Schema Update

- Updated GUIDE.md to reflect the actual [contacts](file:///e:/biznis/telzoznam/components/ui/combobox.tsx#L45-L45) table schema:
  - `id` (BIGINT, PRIMARY KEY)
  - `phone_contact` (BIGINT)
  - `first_name` (TEXT)
  - `last_name` (TEXT)
  - `city` (TEXT)
- Updated health check API to use [contacts](file:///e:/biznis/telzoznam/components/ui/combobox.tsx#L45-L45) table instead of [phone_numbers](file:///e:/biznis/telzoznam/components/ui/combobox.tsx#L45-L45)
- Created lookup API route (`app/api/lookup/route.ts`) to work with the [contacts](file:///e:/biznis/telzoznam/components/ui/combobox.tsx#L45-L45) table
- Created session management library (`lib/session.ts`)
- Created validation library (`lib/validation.ts`)

## Pending Actions

- Install dependencies (use pnpm due to `pnpm-lock.yaml`).
- Create `.env.local` (not committed) with:
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server only)
- Verify minimal connection by calling Supabase from a server route or a simple script.
- Test the lookup API with sample data

## Notes

- No API routes for lookup/payment are implemented yet. First we validate the Supabase connection, then proceed to create `app/api/lookup/route.ts` and related tables/policies.
- Ensure Node 18.18+ or 20+ for Next 15.

## Next Steps (Planned)

1) Install deps and run dev server.
2) Add initial DB connectivity smoke test (server route `/api/health/supabase`).
3) Create SQL for tables (`contacts`, `searches`, etc.) and RLS policies; provide a migration script.
4) Implement `/api/lookup` per app flow, using session cookie rules.
5) Stripe and email integrations after lookup flow is working.