import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { getCurrentPriceInCents } from '@/lib/utils/price'

// Log the environment variables for debugging
console.log('STRIPE_SECRET_KEY present:', !!process.env.STRIPE_SECRET_KEY)
console.log('STRIPE_SECRET_KEY length:', process.env.STRIPE_SECRET_KEY?.length || 0)

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  // Using the default API version from the Stripe package
})

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, email, orderNumber, searchId } = await request.json()
    
    console.log('Creating Stripe session for:', { phoneNumber, email, orderNumber, searchId });

    // Check if Stripe is properly configured
    if (!process.env.STRIPE_SECRET_KEY) {
      console.error('Stripe secret key is not configured');
      return NextResponse.json(
        { error: 'Payment system is not properly configured' },
        { status: 500 }
      );
    }

    // Log the Stripe key info (first 10 chars for security)
    console.log('Stripe key prefix:', process.env.STRIPE_SECRET_KEY?.substring(0, 10));

    // Get the current price from settings
    const priceInCents = await getCurrentPriceInCents();
    console.log('Using dynamic price:', priceInCents, 'cents');

    // Create a Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'Phone Number Lookup',
              description: `Lookup for phone number: ${phoneNumber}`,
            },
            unit_amount: priceInCents, // Dynamic price from settings
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${request.headers.get('origin') || 'http://localhost:3000'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${request.headers.get('origin') || 'http://localhost:3000'}/payment-cancelled`,
      customer_email: email,
      metadata: {
        phoneNumber,
        email,
        orderNumber,
        searchId: searchId || '' // Include searchId in metadata for webhook
      },
    })

    console.log('Stripe session created:', session.id);
    
    // Return the full session object
    return NextResponse.json({ 
      sessionId: session.id,
      url: session.url
    })
  } catch (error) {
    console.error('Stripe error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session', details: (error as Error).message },
      { status: 500 }
    )
  }
}