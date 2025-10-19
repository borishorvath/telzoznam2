import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { getServiceRoleSupabase } from '@/lib/supabase/server'
import { getCurrentPriceInCents } from '@/lib/utils/price'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  // Using the default API version from the Stripe package
})

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || ''

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      console.error('No Stripe signature found')
      return NextResponse.json({ error: 'No signature' }, { status: 400 })
    }

    if (!webhookSecret) {
      console.error('Stripe webhook secret is not configured')
      return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
    }

    // Verify the webhook signature
    let event: Stripe.Event
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    console.log('Received Stripe webhook event:', event.type)

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session
      
      console.log('Processing completed checkout session:', session.id)
      console.log('Session metadata:', session.metadata)

      const { phoneNumber, email, orderNumber, searchId } = session.metadata || {}

      if (!phoneNumber || !email) {
        console.error('Missing metadata in session:', session.metadata)
        return NextResponse.json({ error: 'Missing metadata' }, { status: 400 })
      }

      const supabase = getServiceRoleSupabase()

      let searchRecord
      let updateError

      // If we have a searchId, update that specific record
      if (searchId) {
        console.log('Updating specific search record:', searchId)
        
        const { data: foundRecord, error: findError } = await supabase
          .from('user_search')
          .select('*')
          .eq('id', searchId)
          .single()

        if (findError || !foundRecord) {
          console.error('Could not find search record by ID:', searchId, findError)
          // Fallback to phone/email lookup
        } else {
          searchRecord = foundRecord
        }
      }

      // If no searchId or record not found by ID, find by phone/email
      if (!searchRecord) {
        console.log('Finding search record by phone/email:', phoneNumber, email)
        
        const { data: foundRecord, error: findError } = await supabase
          .from('user_search')
          .select('*')
          .eq('phone_number', phoneNumber)
          .eq('email', email)
          .eq('status', 'pending')
          .order('searched_at', { ascending: false })
          .limit(1)
          .single()

        if (findError || !foundRecord) {
          console.error('Could not find pending search record:', findError)
          return NextResponse.json({ error: 'Search record not found' }, { status: 404 })
        }
        
        searchRecord = foundRecord
      }

      // Update the search record with payment information
      const { error: updateError2 } = await supabase
        .from('user_search')
        .update({
          status: 'paid',
          payment_intent_id: session.id,
          amount_paid: session.amount_total || await getCurrentPriceInCents(), // Use dynamic price
          paid_at: new Date().toISOString()
        })
        .eq('id', searchRecord.id)

      if (updateError2) {
        console.error('Failed to update search record:', updateError2)
        return NextResponse.json({ error: 'Failed to update record' }, { status: 500 })
      }

      console.log('Successfully updated search record:', searchRecord.id)
      
      // Trigger email sending after successful payment
      try {
        console.log('Triggering email send for successful payment');
        
        // Call the send-email API to send the owner information
        const emailResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/send-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email,
            phoneNumber: phoneNumber,
            orderNumber: orderNumber,
            searchId: searchRecord.id,
            language: 'sk' // Default to Slovak
          }),
        });
        
        if (emailResponse.ok) {
          console.log('Email sent successfully via webhook');
        } else {
          const emailError = await emailResponse.json();
          console.error('Failed to send email via webhook:', emailError);
        }
      } catch (emailError) {
        console.error('Error sending email via webhook:', emailError);
        // Don't fail the webhook if email sending fails
      }
      
      return NextResponse.json({ received: true })
    }

    // Handle other event types if needed
    console.log('Unhandled event type:', event.type)
    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}