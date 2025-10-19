import { NextRequest, NextResponse } from 'next/server'
import { sendOwnerInfoEmail, sendPaymentConfirmationEmail } from '@/lib/email'
import { getServiceRoleSupabase } from '@/lib/supabase/server'
import { createPhoneSearchPatterns } from '@/lib/validation'

export async function POST(request: NextRequest) {
  try {
    const { email, phoneNumber, orderNumber, searchId, language } = await request.json()
    
    // Only log in development environment
    if (process.env.NODE_ENV === 'development') {
      console.log('Sending email for:', { email, phoneNumber, orderNumber, searchId });
    }

    // Validate input
    if (!email || !phoneNumber) {
      return NextResponse.json(
        { error: 'Email and phone number are required' },
        { status: 400 }
      );
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    let ownerInfo = {
      firstName: "",
      lastName: "",
      city: undefined as string | undefined,
      zip: null as string | null,
      street: null as string | null,
      number: null as string | null,
      websites: null as string[] | null,
    };

    // If we have a searchId, retrieve the owner information from the database
    if (searchId) {
      const supabase = getServiceRoleSupabase();
      
      // Only log in development environment
      if (process.env.NODE_ENV === 'development') {
        console.log('Retrieving user search record for ID:', searchId);
        console.log('Search ID type:', typeof searchId, 'Search ID value:', searchId);
      }
      
      // Get the user search record which contains the phone number
      const { data: userSearchRecord, error: searchError } = await supabase
        .from('user_search')
        .select('phone_number, found')
        .eq('id', searchId)
        .single();
      
      if (searchError) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Error retrieving user search record:', searchError);
        }
      } else if (userSearchRecord && userSearchRecord.phone_number) {
        if (process.env.NODE_ENV === 'development') {
          console.log('Found user search record with phone number, looking up in companies table:', userSearchRecord.phone_number);
        }
        
        // Look up the info from companies table using multi-value phone logic
        const normalize = (v: string) => (v || '').replace(/\D+/g, '')
        const searchPatterns = createPhoneSearchPatterns(userSearchRecord.phone_number);
        let companyRow: any = null;
        for (const pattern of searchPatterns) {
          const normalizedPattern = normalize(pattern);
          if (!normalizedPattern) continue;
          const { data, error: dbError } = await supabase
            .from('companies')
            .select('company, city, zip, street, number, phone, www')
            .ilike('phone', `%${normalizedPattern}%`);
          if (dbError) continue;
          const candidate = (data || []).find(row => {
            const parts = String(row.phone || '')
              .split(',')
              .map((s: string) => normalize(s).trim())
              .filter(Boolean)
            return parts.includes(normalizedPattern)
          })
          if (candidate) { companyRow = candidate; break; }
        }
        if (companyRow) {
          ownerInfo = {
            firstName: companyRow.company || "",
            lastName: "",
            city: companyRow.city || undefined,
            zip: companyRow.zip || null,
            street: companyRow.street || null,
            number: companyRow.number || null,
            websites: typeof companyRow.www === 'string'
              ? (companyRow.www || '')
                  .split(',')
                  .map((s: string) => s.trim())
                  .filter((s: string) => s.length > 0)
              : Array.isArray(companyRow.www)
                ? (companyRow.www as string[]).map(s => s.trim()).filter(Boolean)
                : null,
          };
          if (process.env.NODE_ENV === 'development') {
            console.log('Found company info:', companyRow);
          }
        }
      } else {
        if (process.env.NODE_ENV === 'development') {
          console.log('No user search record found for ID or phone number missing:', searchId);
        }
      }
    } else {
      if (process.env.NODE_ENV === 'development') {
        console.log('No searchId provided, using demo data');
      }
    }

    // Ensure required owner fields are present for email template validation
    const safeOwnerInfo = {
      firstName: ownerInfo.firstName && ownerInfo.firstName.trim() ? ownerInfo.firstName : 'Unknown',
      lastName: ownerInfo.lastName && ownerInfo.lastName.trim() ? ownerInfo.lastName : '-',
      city: ownerInfo.city,
      zip: ownerInfo.zip ?? null,
      street: ownerInfo.street ?? null,
      number: ownerInfo.number ?? null,
      websites: ownerInfo.websites ?? null,
    }

    // Send the owner information email with proper language
    await sendOwnerInfoEmail(email, phoneNumber, safeOwnerInfo, language || 'sk');
    
    // Optionally, send a payment confirmation email as well
    if (orderNumber) {
      await sendPaymentConfirmationEmail(email, phoneNumber, orderNumber);
    }

    // Update the user search record to indicate that the result has been sent
    if (searchId) {
      const supabase = getServiceRoleSupabase();
      await supabase
        .from('user_search')
        .update({ result_sent_at: new Date().toISOString() })
        .eq('id', searchId);
    }

    return NextResponse.json({ 
      success: true,
      message: 'Email sent successfully',
      ownerInfo
    });
  } catch (error: any) {
    console.error('Error sending email:', error);
    
    // Provide more detailed error information
    let errorMessage = 'Failed to send email';
    let statusCode = 500;
    
    if (error.message) {
      errorMessage = error.message;
      // Check for specific error types
      if (error.message.includes('RESEND_API_KEY')) {
        errorMessage = 'Email service configuration error';
        statusCode = 503; // Service Unavailable
      } else if (error.message.includes('Invalid email')) {
        errorMessage = 'Invalid email address provided';
        statusCode = 400; // Bad Request
      } else if (error.message.includes('rate limit')) {
        errorMessage = 'Email service rate limit exceeded';
        statusCode = 429; // Too Many Requests
      }
    } else if (error.response) {
      errorMessage = `API Error: ${error.response.status} - ${error.response.statusText}`;
      statusCode = error.response.status || 500;
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error.message || 'Unknown error occurred',
        timestamp: new Date().toISOString()
      },
      { status: statusCode }
    );
  }
}