import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    
    return NextResponse.json({
      success: true,
      config: {
        hasApiKey: !!apiKey,
        apiKeyPrefix: apiKey ? apiKey.substring(0, 10) + '...' : null,
        fromEmail: fromEmail || 'Default: PhoneFinder <onboarding@resend.dev>',
        nodeEnv: process.env.NODE_ENV
      }
    });
  } catch (error: any) {
    return NextResponse.json(
      { 
        error: 'Configuration check failed',
        details: error.message
      },
      { status: 500 }
    );
  }
}