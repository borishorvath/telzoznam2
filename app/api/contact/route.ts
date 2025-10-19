import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

const resend = new Resend(process.env.RESEND_API_KEY)

interface ContactFormData {
  name: string
  email: string
  message: string
}

// Helper function to get admin email from settings
async function getAdminEmail(): Promise<string | null> {
  try {
    const supabase = getServiceRoleSupabase()
    
    const { data: adminEmailSetting, error } = await supabase
      .from('settings')
      .select('setting_value')
      .eq('setting_key', 'admin_email')
      .single()

    if (error || !adminEmailSetting) {
      console.warn('Could not fetch admin email from settings:', error)
      return null
    }

    return adminEmailSetting.setting_value || null
  } catch (error) {
    console.error('Error fetching admin email:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, email, message }: ContactFormData = await request.json()

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Get admin email from database
    const adminEmail = await getAdminEmail()
    
    console.log('Debug info:', {
      adminEmailFound: !!adminEmail,
      adminEmail: adminEmail ? 'configured' : 'not configured',
      resendKeyConfigured: !!process.env.RESEND_API_KEY
    })
    
    if (!adminEmail) {
      console.error('No admin email configured in settings')
      return NextResponse.json(
        { error: 'Admin email not configured. Please contact the administrator.' },
        { status: 500 }
      )
    }

    // Validate Resend API key
    if (!process.env.RESEND_API_KEY) {
      console.error('RESEND_API_KEY environment variable is not set')
      return NextResponse.json(
        { error: 'Email service not configured. Please contact the administrator.' },
        { status: 500 }
      )
    }

    // Send email to admin
    const { data, error } = await resend.emails.send({
      from: 'onboarding@resend.dev', // Using Resend's test domain
      to: [adminEmail],
      subject: `New Contact Form Message from ${name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>New Contact Message</title>
        </head>
        <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f4f4f4;">
          <div style="background-color: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="text-align: center; border-bottom: 2px solid #ff9500; padding-bottom: 20px; margin-bottom: 30px;">
              <h1 style="color: #ff9500; margin: 0; font-size: 28px; font-weight: bold;">PhoneFinder</h1>
              <p style="color: #666; margin: 10px 0 0; font-size: 16px;">New Contact Form Message</p>
            </div>
            
            <!-- Content -->
            <div style="margin-bottom: 30px;">
              <h2 style="color: #333; margin: 0 0 20px; font-size: 20px;">Contact Details</h2>
              
              <div style="background-color: #f8f9fa; border-left: 4px solid #ff9500; padding: 20px; margin-bottom: 20px; border-radius: 5px;">
                <div style="margin-bottom: 15px;">
                  <strong style="color: #333; display: block; margin-bottom: 5px;">Name:</strong>
                  <span style="color: #555; font-size: 16px;">${name}</span>
                </div>
                
                <div style="margin-bottom: 15px;">
                  <strong style="color: #333; display: block; margin-bottom: 5px;">Email:</strong>
                  <a href="mailto:${email}" style="color: #ff9500; text-decoration: none; font-size: 16px;">${email}</a>
                </div>
                
                <div>
                  <strong style="color: #333; display: block; margin-bottom: 5px;">Sent at:</strong>
                  <span style="color: #555; font-size: 14px;">${new Date().toLocaleString('sk-SK', { 
                    timeZone: 'Europe/Bratislava',
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</span>
                </div>
              </div>
              
              <h3 style="color: #333; margin: 0 0 15px; font-size: 18px;">Message:</h3>
              <div style="background-color: #ffffff; border: 1px solid #dee2e6; border-radius: 5px; padding: 20px; white-space: pre-wrap; font-size: 16px; line-height: 1.6; color: #555;">${message}</div>
            </div>
            
            <!-- Action Button -->
            <div style="text-align: center; margin-bottom: 30px;">
              <a href="mailto:${email}?subject=Re: Your Contact Form Message" 
                 style="background-color: #ff9500; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block; font-size: 16px;">
                Reply to ${name}
              </a>
            </div>
            
            <!-- Footer -->
            <div style="border-top: 1px solid #dee2e6; padding-top: 20px; text-align: center; color: #666; font-size: 14px;">
              <p style="margin: 0;">This message was sent via the PhoneFinder contact form.</p>
              <p style="margin: 5px 0 0;">© ${new Date().getFullYear()} PhoneFinder. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
New Contact Form Message from PhoneFinder

Contact Details:
Name: ${name}
Email: ${email}
Sent at: ${new Date().toLocaleString('sk-SK', { 
  timeZone: 'Europe/Bratislava',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
})}

Message:
${message}

---
This message was sent via the PhoneFinder contact form.
Reply to: ${email}
      `,
    })

    if (error) {
      console.error('Resend API error:', {
        error,
        adminEmail,
        apiKeyConfigured: !!process.env.RESEND_API_KEY
      })
      return NextResponse.json(
        { error: `Failed to send email: ${error.message || 'Unknown error'}` },
        { status: 500 }
      )
    }

    console.log('Contact email sent successfully:', data)

    return NextResponse.json(
      { 
        success: true, 
        message: 'Contact message sent successfully',
        emailId: data?.id 
      },
      { status: 200 }
    )

  } catch (error) {
    console.error('Contact API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}