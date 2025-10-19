Complete Setup Guide for Telephone Number Lookup Application
Project Overview
A telephone number lookup service where users search for phone number owners, pay via Stripe, and receive results via email.
Tech Stack

Frontend/Backend: Next.js 14+ (App Router)
Database: Supabase (PostgreSQL)
Payment: Stripe
Email: Resend or SendGrid
Deployment: Vercel

Database Architecture
Supabase Setup
Note: Supabase (PostgreSQL) is excellent for 2M records with proper indexing.
sql-- Contacts Table
CREATE TABLE contacts (
  id BIGINT PRIMARY KEY,
  phone_contact BIGINT,
  first_name TEXT,
  last_name TEXT,
  city TEXT
);

-- Index for fast lookups
CREATE INDEX idx_contacts_phone ON contacts(phone_contact);

-- Searches Table (tracks all searches)
CREATE TABLE searches (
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

CREATE INDEX idx_searches_session ON searches(session_id);
CREATE INDEX idx_searches_status ON searches(status);
CREATE INDEX idx_searches_payment_intent ON searches(payment_intent_id);

-- Admin Users Table
CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics Table
CREATE TABLE analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(100) NOT NULL,
  session_id VARCHAR(255),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_analytics_event_type ON analytics(event_type);
CREATE INDEX idx_analytics_created_at ON analytics(created_at);

-- Enable Row Level Security
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE searches ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies (adjust based on your needs)
CREATE POLICY "Allow public read on contacts for lookup" 
  ON contacts FOR SELECT 
  USING (true);

CREATE POLICY "Allow insert on searches" 
  ON searches FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Allow update on searches" 
  ON searches FOR UPDATE 
  USING (true);
Environment Variables
Create .env.local:
bash# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
NEXT_PUBLIC_STRIPE_PRICE_ID=your_price_id

# Email Service (Resend recommended)
RESEND_API_KEY=your_resend_api_key
FROM_EMAIL=noreply@yourdomain.com

# App Config
NEXT_PUBLIC_APP_URL=http://localhost:3000
LOOKUP_PRICE=999  # Price in cents ($9.99)
SESSION_TIMEOUT_MINUTES=15

# Admin
ADMIN_SECRET_KEY=your_strong_secret_for_admin_jwt
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=5
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
Project Structure
/app
  /api
    /lookup
      /route.ts                 # Search phone number
    /stripe
      /create-checkout/route.ts # Create Stripe checkout
      /webhook/route.ts         # Handle Stripe webhooks
    /admin
      /auth/route.ts           # Admin authentication
      /stats/route.ts          # Dashboard statistics
      /searches/route.ts       # Get all searches
      /numbers/route.ts        # Manage phone numbers
  /admin
    /page.tsx                  # Admin dashboard
    /layout.tsx               # Admin layout with auth
  /layout.tsx                  # Root layout
  /page.tsx                    # Homepage
  /success/page.tsx           # Payment success page
  /cancel/page.tsx            # Payment cancelled page

/components
  /search-form.tsx            # Main search form
  /payment-modal.tsx          # Payment UI
  /admin
    /dashboard.tsx            # Admin dashboard components
    /stats-cards.tsx          # Statistics display
    /searches-table.tsx       # Searches list
    /phone-numbers-table.tsx  # Phone numbers management

/lib
  /supabase
    /client.ts                # Supabase client
    /server.ts                # Supabase server client
  /stripe.ts                  # Stripe configuration
  /email.ts                   # Email sending functions
  /session.ts                 # Session management
  /utils.ts                   # Utility functions
  /validation.ts              # Input validation

/types
  /index.ts                   # TypeScript types

/middleware.ts                # Rate limiting & session management
Key Features Implementation
1. Cookie Management
typescript// lib/session.ts
import { cookies } from 'next/headers';
import { v4 as uuidv4 } from 'uuid';

export interface SessionData {
  sessionId: string;
  visitedAt: string;
  searchedNumbers: Array<{
    number: string;
    searchedAt: string;
    paidAt?: string;
    expiresAt?: string;
  }>;
}

export async function getOrCreateSession(): Promise<SessionData> {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('phone_lookup_session');
  
  if (sessionCookie) {
    try {
      return JSON.parse(sessionCookie.value);
    } catch {
      // Invalid cookie, create new session
    }
  }
  
  const newSession: SessionData = {
    sessionId: uuidv4(),
    visitedAt: new Date().toISOString(),
    searchedNumbers: []
  };
  
  return newSession;
}

export async function updateSession(data: SessionData) {
  const cookieStore = cookies();
  cookieStore.set('phone_lookup_session', JSON.stringify(data), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365 // 1 year
  });
}

export async function checkIfBlocked(session: SessionData): Promise<{
  blocked: boolean;
  reason?: string;
  expiresAt?: string;
}> {
  const now = new Date();
  const pendingSearch = session.searchedNumbers.find(s => 
    s.expiresAt && new Date(s.expiresAt) > now && !s.paidAt
  );
  
  if (pendingSearch) {
    return {
      blocked: true,
      reason: 'pending_payment',
      expiresAt: pendingSearch.expiresAt
    };
  }
  
  return { blocked: false };
}
2. Phone Number Lookup API
typescript// app/api/lookup/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getOrCreateSession, updateSession, checkIfBlocked } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { validatePhoneNumber, validateEmail } from '@/lib/validation';

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, email } = await request.json();
    
    // Validation
    if (!validatePhoneNumber(phoneNumber)) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }
    
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }
    
    // Session management
    const session = await getOrCreateSession();
    const blockCheck = await checkIfBlocked(session);
    
    if (blockCheck.blocked) {
      return NextResponse.json(
        { 
          error: 'Please complete your pending payment first',
          expiresAt: blockCheck.expiresAt
        },
        { status: 403 }
      );
    }
    
    // Search in database
    const supabase = createClient();
    const { data: phoneData, error } = await supabase
      .from('phone_numbers')
      .select('id, owner_name')
      .eq('phone_number', phoneNumber)
      .single();
    
    if (error || !phoneData) {
      return NextResponse.json(
        { found: false, message: 'Phone number not found in our database' },
        { status: 404 }
      );
    }
    
    // Create search record
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    const { data: searchRecord } = await supabase
      .from('searches')
      .insert({
        session_id: session.sessionId,
        phone_number: phoneNumber,
        email,
        found: true,
        status: 'pending',
        expires_at: expiresAt.toISOString()
      })
      .select()
      .single();
    
    // Update session
    session.searchedNumbers.push({
      number: phoneNumber,
      searchedAt: new Date().toISOString(),
      expiresAt: expiresAt.toISOString()
    });
    await updateSession(session);
    
    // Log analytics
    await supabase.from('analytics').insert({
      event_type: 'phone_lookup',
      session_id: session.sessionId,
      metadata: { phone_number: phoneNumber, found: true }
    });
    
    return NextResponse.json({
      found: true,
      searchId: searchRecord.id,
      message: 'Phone number found! Please proceed to payment.'
    });
    
  } catch (error) {
    console.error('Lookup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
3. Stripe Integration
typescript// lib/stripe.ts
import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-10-28.acacia',
});

// app/api/stripe/create-checkout/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const { searchId } = await request.json();
    
    const supabase = createClient();
    const { data: search, error } = await supabase
      .from('searches')
      .select('*')
      .eq('id', searchId)
      .single();
    
    if (error || !search) {
      return NextResponse.json({ error: 'Search not found' }, { status: 404 });
    }
    
    if (search.status === 'paid') {
      return NextResponse.json({ error: 'Already paid' }, { status: 400 });
    }
    
    // Check if expired
    if (new Date(search.expires_at) < new Date()) {
      await supabase
        .from('searches')
        .update({ status: 'expired' })
        .eq('id', searchId);
      return NextResponse.json({ error: 'Search expired' }, { status: 410 });
    }
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cancel`,
      metadata: {
        searchId: search.id,
      },
      customer_email: search.email,
    });
    
    // Update search with payment intent
    await supabase
      .from('searches')
      .update({ payment_intent_id: session.id })
      .eq('id', searchId);
    
    return NextResponse.json({ sessionId: session.id, url: session.url });
    
  } catch (error) {
    console.error('Stripe error:', error);
    return NextResponse.json(
      { error: 'Payment creation failed' },
      { status: 500 }
    );
  }
}
4. Stripe Webhook Handler
typescript// app/api/stripe/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient } from '@/lib/supabase/server';
import { sendResultEmail } from '@/lib/email';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = headers().get('stripe-signature')!;
  
  let event: Stripe.Event;
  
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }
  
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const searchId = session.metadata?.searchId;
    
    if (!searchId) {
      return NextResponse.json({ error: 'No search ID' }, { status: 400 });
    }
    
    const supabase = createClient();
    
    // Get search record
    const { data: search } = await supabase
      .from('searches')
      .select('*, phone_numbers(*)')
      .eq('id', searchId)
      .single();
    
    if (!search) {
      return NextResponse.json({ error: 'Search not found' }, { status: 404 });
    }
    
    // Update search status
    await supabase
      .from('searches')
      .update({
        status: 'paid',
        paid_at: new Date().toISOString(),
        amount_paid: session.amount_total
      })
      .eq('id', searchId);
    
    // Get phone number owner
    const { data: phoneData } = await supabase
      .from('phone_numbers')
      .select('owner_name, additional_info')
      .eq('phone_number', search.phone_number)
      .single();
    
    if (phoneData) {
      // Send email with result
      await sendResultEmail({
        to: search.email,
        phoneNumber: search.phone_number,
        ownerName: phoneData.owner_name,
        additionalInfo: phoneData.additional_info
      });
      
      // Mark as completed
      await supabase
        .from('searches')
        .update({
          status: 'completed',
          result_sent_at: new Date().toISOString()
        })
        .eq('id', searchId);
    }
    
    // Log analytics
    await supabase.from('analytics').insert({
      event_type: 'payment_completed',
      session_id: search.session_id,
      metadata: { search_id: searchId, amount: session.amount_total }
    });
  }
  
  return NextResponse.json({ received: true });
}
5. Email Service
typescript// lib/email.ts
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailParams {
  to: string;
  phoneNumber: string;
  ownerName: string;
  additionalInfo?: any;
}

export async function sendResultEmail({
  to,
  phoneNumber,
  ownerName,
  additionalInfo
}: EmailParams) {
  try {
    await resend.emails.send({
      from: process.env.FROM_EMAIL!,
      to,
      subject: `Phone Lookup Results for ${phoneNumber}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
              .content { background: #f9fafb; padding: 30px; margin: 20px 0; border-radius: 8px; }
              .result { background: white; padding: 20px; border-radius: 6px; margin: 15px 0; }
              .label { font-weight: bold; color: #6B7280; }
              .value { color: #111827; font-size: 18px; margin: 10px 0; }
              .footer { text-align: center; color: #6B7280; font-size: 14px; margin-top: 30px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Phone Lookup Results</h1>
              </div>
              <div class="content">
                <p>Thank you for your purchase. Here are the results for your phone number lookup:</p>
                <div class="result">
                  <div class="label">Phone Number:</div>
                  <div class="value">${phoneNumber}</div>
                </div>
                <div class="result">
                  <div class="label">Owner Name:</div>
                  <div class="value">${ownerName}</div>
                </div>
                ${additionalInfo ? `
                  <div class="result">
                    <div class="label">Additional Information:</div>
                    <div class="value">${JSON.stringify(additionalInfo, null, 2)}</div>
                  </div>
                ` : ''}
              </div>
              <div class="footer">
                <p>This information is provided as-is. Please use responsibly.</p>
                <p>&copy; ${new Date().getFullYear()} Phone Lookup Service. All rights reserved.</p>
              </div>
            </div>
          </body>
        </html>
      `
    });
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
}
6. Admin Dashboard
typescript// app/api/admin/stats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyAdminAuth } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  const authResult = await verifyAdminAuth(request);
  if (!authResult.authorized) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const supabase = createClient();
  
  // Get statistics
  const [
    { count: totalSearches },
    { count: paidSearches },
    { count: pendingSearches },
    { data: recentSearches },
    { data: revenue }
  ] = await Promise.all([
    supabase.from('searches').select('*', { count: 'exact', head: true }),
    supabase.from('searches').select('*', { count: 'exact', head: true }).eq('status', 'paid'),
    supabase.from('searches').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('searches').select('*').order('searched_at', { ascending: false }).limit(10),
    supabase.from('searches').select('amount_paid').eq('status', 'paid')
  ]);
  
  const totalRevenue = revenue?.reduce((sum, s) => sum + (s.amount_paid || 0), 0) || 0;
  
  return NextResponse.json({
    totalSearches,
    paidSearches,
    pendingSearches,
    totalRevenue,
    conversionRate: totalSearches ? (paidSearches / totalSearches * 100).toFixed(2) : 0,
    recentSearches
  });
}
Deployment Checklist

Supabase Setup:

Create project
Run SQL migrations
Get API keys
Set up RLS policies
Import phone numbers data


Stripe Setup:

Create product and price
Get API keys
Set up webhook endpoint
Test with test mode


Email Setup:

Sign up for Resend/SendGrid
Verify domain
Get API key


Vercel Deployment:

Connect GitHub repo
Add all environment variables
Deploy
Add Stripe webhook URL


Security:

Enable rate limiting
Set up CORS properly
Add CAPTCHA to search form
Implement proper session expiry
Secure admin routes