# Database Migrations

This directory contains SQL migration scripts for setting up the database schema.

## Migration Scripts

1. [001_create_contacts_table.sql](file:///e:/biznis/telzoznam/db/migrations/001_create_contacts_table.sql) - Creates the contacts table for storing phone number information
2. [002_create_searches_table.sql](file:///e:/biznis/telzoznam/db/migrations/002_create_searches_table.sql) - Creates the searches table for tracking user searches
3. [003_create_analytics_table.sql](file:///e:/biznis/telzoznam/db/migrations/003_create_analytics_table.sql) - Creates the analytics table for tracking events

## How to Apply Migrations

To apply these migrations to your Supabase database:

1. Open the Supabase dashboard
2. Navigate to the SQL editor
3. Copy and paste each migration script in order
4. Run each script

## Table Structures

### contacts
- `id` (BIGINT, PRIMARY KEY) - Unique identifier
- `phone_contact` (BIGINT) - Phone number
- `first_name` (TEXT) - First name of the contact
- `last_name` (TEXT) - Last name of the contact
- `city` (TEXT) - City of the contact

### searches
- `id` (UUID, PRIMARY KEY) - Unique identifier
- `session_id` (VARCHAR) - User session identifier
- `phone_number` (VARCHAR) - Phone number searched
- `email` (VARCHAR) - User's email
- `status` (VARCHAR) - Search status (pending, paid, completed, expired)
- `found` (BOOLEAN) - Whether the phone number was found
- `payment_intent_id` (VARCHAR) - Stripe payment intent ID
- `amount_paid` (INTEGER) - Amount paid in cents
- `searched_at` (TIMESTAMP) - When the search was performed
- `paid_at` (TIMESTAMP) - When payment was completed
- `expires_at` (TIMESTAMP) - When the search expires
- `result_sent_at` (TIMESTAMP) - When the result was sent

### analytics
- `id` (UUID, PRIMARY KEY) - Unique identifier
- `event_type` (VARCHAR) - Type of event
- `session_id` (VARCHAR) - User session identifier
- `metadata` (JSONB) - Additional event data
- `created_at` (TIMESTAMP) - When the event occurred