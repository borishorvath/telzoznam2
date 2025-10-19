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
    let source: 'contacts' | 'companies' | 'unknown' = 'unknown'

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
          console.log('Found user search record with phone number, looking up in contacts/companies:', userSearchRecord.phone_number);
        }

        const normalize = (v: string) => (v || '').replace(/\D+/g, '')
        const patterns = createPhoneSearchPatterns(userSearchRecord.phone_number);
        const buildVariants = (np: string) => {
          const vars = new Set<string>()
          vars.add(np)
          if (np.startsWith('421')) {
            const local = np.slice(3)
            vars.add(local)
            if (!local.startsWith('0')) vars.add('0' + local)
          }
          if (np.startsWith('0')) vars.add(np.slice(1))
          return Array.from(vars)
        }

        // 1) Try contacts first
        let contactRow: any = null
        for (const p of patterns) {
          const np = normalize(p)
          if (!np) continue
          const suffixLengths = [12,11,10,9,8,7,6,5]
          let candidates: any[] = []
          for (const L of suffixLengths) {
            const sfx = np.length >= L ? np.slice(-L) : ''
            if (!sfx) continue
            const { data } = await supabase
              .from('contacts')
              .select('id, phone_contact, first_name, last_name, city')
              .ilike('phone_contact', `%${sfx}%`)
              .limit(200)
            if (data && data.length) candidates = candidates.concat(data)
            const exactSfx = (candidates || []).find(row => {
              const tokens = String(row.phone_contact || '').split(/\D+/).filter(Boolean)
              const normTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
              const variants = buildVariants(np)
              return normTokens.some(tok => variants.includes(tok))
            })
            if (exactSfx) { contactRow = exactSfx; break }
          }
          if (!contactRow) {
            const interleaved = `%${np.split('').join('%')}%`
            const { data } = await supabase
              .from('contacts')
              .select('id, phone_contact, first_name, last_name, city')
              .ilike('phone_contact', interleaved)
              .limit(500)
            const exact = (data || []).find(row => {
              const tokens = String(row.phone_contact || '').split(/\D+/).filter(Boolean)
              const normTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
              const variants = buildVariants(np)
              return normTokens.some(tok => variants.includes(tok))
            })
            if (exact) { contactRow = exact }
          }
          if (contactRow) break
        }
        if (contactRow) {
          ownerInfo = {
            firstName: contactRow.first_name || '',
            lastName: contactRow.last_name || '-',
            city: contactRow.city || undefined,
            zip: null,
            street: null,
            number: null,
            websites: null,
          }
          source = 'contacts'
        } else {
          // 2) Fallback to companies
          let companyRow: any = null
          for (const pattern of patterns) {
            const np = normalize(pattern)
            if (!np) continue
            const suffixLengths = [12,11,10,9,8,7,6,5]
            let candidates: any[] = []
            for (const L of suffixLengths) {
              const sfx = np.length >= L ? np.slice(-L) : ''
              if (!sfx) continue
              const { data } = await supabase
                .from('companies')
                .select('company, city, zip, street, number, phone, www')
                .ilike('phone', `%${sfx}%`)
                .limit(200)
              if (data && data.length) candidates = candidates.concat(data)
              const exactSfx = (candidates || []).find(row => {
                const tokens = String(row.phone || '').split(/\D+/).filter(Boolean)
                const normTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
                const variants = buildVariants(np)
                return normTokens.some(tok => variants.includes(tok))
              })
              if (exactSfx) { companyRow = exactSfx; break }
            }
            if (!companyRow) {
              const interleaved = `%${np.split('').join('%')}%`
              const { data } = await supabase
                .from('companies')
                .select('company, city, zip, street, number, phone, www')
                .ilike('phone', interleaved)
                .limit(500)
              const interExact = (data || []).find(row => {
                const tokens = String(row.phone || '').split(/\D+/).filter(Boolean)
                const normTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
                const variants = buildVariants(np)
                return normTokens.some(tok => variants.includes(tok))
              })
              if (interExact) { companyRow = interExact }
            }
            if (companyRow) break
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
            source = 'companies'
            if (process.env.NODE_ENV === 'development') {
              console.log('Found company info:', companyRow);
            }
          }

          // 3) Final rescue: strict normalization full-table scan
          if (!contactRow && !companyRow) {
            const mainNp = normalize(String(userSearchRecord.phone_number))
            const variants = buildVariants(mainNp)

            // Contacts scan (up to 5000)
            const { data: allContacts } = await supabase
              .from('contacts')
              .select('id, phone_contact, first_name, last_name, city')
              .limit(5000)
            const exactCt = (allContacts || []).find(row => {
              const raw = String(row.phone_contact || '')
              const tokens = raw.split(/\D+/).filter(Boolean)
              const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
              return normalizedTokens.some(tok => variants.includes(tok))
            })
            if (exactCt) {
              contactRow = exactCt
              ownerInfo = {
                firstName: contactRow.first_name || (contactRow.last_name ? 'Unknown' : ''),
                lastName: contactRow.last_name || '-',
                city: contactRow.city || undefined,
                zip: null,
                street: null,
                number: null,
                websites: null,
              }
              source = 'contacts'
            }

            // Companies scan (only if still not found)
            if (!contactRow) {
              const { data: allCompanies } = await supabase
                .from('companies')
                .select('company, city, zip, street, number, phone, www')
                .limit(5000)
              const exactC = (allCompanies || []).find(row => {
                const raw = String(row.phone || '')
                const tokens = raw.split(/\D+/).filter(Boolean)
                const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
                return normalizedTokens.some(tok => variants.includes(tok))
              })
              if (exactC) {
                companyRow = exactC
                ownerInfo = {
                  firstName: companyRow.company || "",
                  lastName: "",
                  city: companyRow.city || undefined,
                  zip: companyRow.zip || null,
                  street: companyRow.street || null,
                  number: companyRow.number || null,
                  websites: typeof companyRow.www === 'string'
                    ? (companyRow.www || '').split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
                    : Array.isArray(companyRow.www)
                      ? (companyRow.www as string[]).map(s => s.trim()).filter(Boolean)
                      : null,
                }
                source = 'companies'
              }
            }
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
      // Perform lookup using the provided phoneNumber directly
      const supabase = getServiceRoleSupabase();
      const normalize = (v: string) => (v || '').replace(/\D+/g, '')
      const patterns = createPhoneSearchPatterns(phoneNumber);
      const buildVariants = (np: string) => {
        const vars = new Set<string>()
        vars.add(np)
        if (np.startsWith('421')) {
          const local = np.slice(3)
          vars.add(local)
          if (!local.startsWith('0')) vars.add('0' + local)
        }
        if (np.startsWith('0')) vars.add(np.slice(1))
        return Array.from(vars)
      }
      let contactRow: any = null, companyRow: any = null
      // Contacts
      for (const p of patterns) {
        const np = normalize(p)
        if (!np) continue
        const { data } = await supabase
          .from('contacts')
          .select('id, phone_contact, first_name, last_name, city')
          .ilike('phone_contact', `%${np.slice(-6)}%`)
          .limit(500)
        const exact = (data || []).find(row => {
          const tokens = String(row.phone_contact || '').split(/\D+/).filter(Boolean)
          const normTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
          const variants = buildVariants(np)
          return normTokens.some(tok => variants.includes(tok))
        })
        if (exact) { contactRow = exact; break }
      }
      if (contactRow) {
        ownerInfo = {
          firstName: contactRow.first_name || '',
          lastName: contactRow.last_name || '-',
          city: contactRow.city || undefined,
          zip: null,
          street: null,
          number: null,
          websites: null,
        }
        source = 'contacts'
      } else {
        // Companies
        for (const p of patterns) {
          const np = normalize(p)
          if (!np) continue
          const { data } = await supabase
            .from('companies')
            .select('company, city, zip, street, number, phone, www')
            .ilike('phone', `%${np.slice(-6)}%`)
            .limit(500)
          const exact = (data || []).find(row => {
            const tokens = String(row.phone || '').split(/\D+/).filter(Boolean)
            const normTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
            const variants = buildVariants(np)
            return normTokens.some(tok => variants.includes(tok))
          })
          if (exact) { companyRow = exact; break }
        }
        if (companyRow) {
          ownerInfo = {
            firstName: companyRow.company || '',
            lastName: '',
            city: companyRow.city || undefined,
            zip: companyRow.zip || null,
            street: companyRow.street || null,
            number: companyRow.number || null,
            websites: typeof companyRow.www === 'string'
              ? (companyRow.www || '').split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0)
              : Array.isArray(companyRow.www)
                ? (companyRow.www as string[]).map(s => s.trim()).filter(Boolean)
                : null,
          }
          source = 'companies'
        }
      }
    }

    // Ensure required owner fields are present for email template validation
    // Derive a usable name: if firstName is missing but lastName exists, move lastName into firstName
    const computedFirst = ownerInfo.firstName && ownerInfo.firstName.trim()
      ? ownerInfo.firstName
      : (ownerInfo.lastName && ownerInfo.lastName.trim() && ownerInfo.lastName !== '-' ? ownerInfo.lastName : 'Unknown')
    const computedLast = ownerInfo.lastName && ownerInfo.lastName.trim() && ownerInfo.lastName !== '-' ? ownerInfo.lastName : '-'

    const safeOwnerInfo = {
      firstName: computedFirst,
      lastName: computedLast,
      city: ownerInfo.city,
      zip: ownerInfo.zip ?? null,
      street: ownerInfo.street ?? null,
      number: ownerInfo.number ?? null,
      websites: ownerInfo.websites ?? null,
    }

    // Send the owner information email with proper language and source-specific template tweaks
    await sendOwnerInfoEmail(email, phoneNumber, safeOwnerInfo, language || 'sk', source);
    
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