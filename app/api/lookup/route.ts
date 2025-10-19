import { NextRequest, NextResponse } from 'next/server'
import { getOrCreateSession, updateSession, checkIfBlocked } from '@/lib/session'
import { getServiceRoleSupabase } from '@/lib/supabase/server'
import { validatePhoneNumber, validateEmail, createPhoneSearchPatterns } from '@/lib/validation'
import { generateOrderNumber } from '@/lib/utils/id-generator'

export async function POST(request: NextRequest) {
  try {
    const { phoneNumber, email } = await request.json()
    
    // Get IP address from request with comprehensive extraction
    const getClientIP = (request: NextRequest): string => {
      // Try different headers in order of preference
      const xForwardedFor = request.headers.get('x-forwarded-for')
      const xRealIP = request.headers.get('x-real-ip')
      const xClientIP = request.headers.get('x-client-ip')
      const cfConnectingIP = request.headers.get('cf-connecting-ip') // Cloudflare
      
      // x-forwarded-for can contain multiple IPs (client, proxy1, proxy2)
      // The first one is usually the real client IP
      if (xForwardedFor) {
        const ips = xForwardedFor.split(',').map(ip => ip.trim())
        const clientIP = ips[0]
        if (clientIP && clientIP !== '::1' && clientIP !== '127.0.0.1') {
          return clientIP
        }
      }
      
      // Try other headers
      if (cfConnectingIP && cfConnectingIP !== '::1' && cfConnectingIP !== '127.0.0.1') {
        return cfConnectingIP
      }
      
      if (xRealIP && xRealIP !== '::1' && xRealIP !== '127.0.0.1') {
        return xRealIP
      }
      
      if (xClientIP && xClientIP !== '::1' && xClientIP !== '127.0.0.1') {
        return xClientIP
      }
      
      // In development, we might get localhost IPs
      if (xForwardedFor && (xForwardedFor.includes('::1') || xForwardedFor.includes('127.0.0.1'))) {
        return 'localhost-dev'
      }
      
      if (xRealIP === '::1' || xRealIP === '127.0.0.1') {
        return 'localhost-dev'
      }
      
      return 'unknown'
    }
    
    const ip = getClientIP(request)
    
    // Validation
    if (!validatePhoneNumber(phoneNumber)) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      )
    }
    
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }
    
    // Session management
    const session = await getOrCreateSession()
    const blockCheck = await checkIfBlocked(session)
    
    if (blockCheck.blocked) {
      return NextResponse.json(
        { 
          error: 'Please complete your pending payment first',
          expiresAt: blockCheck.expiresAt
        },
        { status: 403 }
      )
    }
    
    // Create search patterns for the phone number
    const searchPatterns = createPhoneSearchPatterns(phoneNumber)
    
    // Search in database using service role key to bypass RLS
    const supabase = getServiceRoleSupabase()
    
    // Helper to normalize numbers by stripping non-digits
    const normalize = (v: string) => (v || '').replace(/\D+/g, '')

    // Try each pattern until we find a match in companies.phone (comma-separated list)
    let companyData: any = null
    let error = null

    for (const pattern of searchPatterns) {
      const normalizedPattern = normalize(pattern)
      if (!normalizedPattern) continue

      // Broad DB filter using ilike to narrow candidates, then exact-match in app
      const { data, error: dbError } = await supabase
        .from('companies')
        .select('id, company, city, zip, street, number, phone, www')
        .ilike('phone', `%${normalizedPattern}%`)

      if (dbError) {
        error = dbError
        continue
      }

      // Inspect candidates and find an exact token match after splitting by comma
      const candidate = (data || []).find(row => {
        const parts = String(row.phone || '')
          .split(',')
          .map((s: string) => normalize(s).trim())
          .filter(Boolean)
        return parts.includes(normalizedPattern)
      })

      if (candidate) {
        companyData = candidate
        break
      }
    }
    
    if (!companyData) {
      // Create a search record in the database even if not found
      const orderNumber = generateOrderNumber()
      const searchRecord = {
        session_id: session.sessionId,
        phone_number: phoneNumber,
        email: email,
        ip_address: ip,
        found: false,
        order_number: orderNumber,
        searched_at: new Date().toISOString()
      }
      
      const { data: insertedSearch, error: insertError } = await supabase
        .from('user_search')
        .insert([searchRecord])
        .select()
        .single()
      
      if (insertError) {
        console.error('Error creating search record:', insertError)
      }
      
      return NextResponse.json(
        { found: false, message: 'Phone number not found in our database' },
        { status: 404 }
      )
    }
    
    // Create a search record in the database
    const orderNumber = generateOrderNumber()
    const searchRecord = {
      session_id: session.sessionId,
      phone_number: phoneNumber,
      email: email,
      ip_address: ip,
      found: true,
      order_number: orderNumber,
      searched_at: new Date().toISOString()
    }
    
    const { data: insertedSearch, error: insertError } = await supabase
      .from('user_search')
      .insert([searchRecord])
      .select()
      .single()
    
    if (insertError) {
      console.error('Error creating search record:', insertError)
      // Don't fail the request if we can't create the search record
    }
    
    // For now, we'll return the contact data directly
    // In a full implementation, we would create a search record and handle payments
    
    // Use first www when multiple are present
    const firstWww = String(companyData.www || '')
      .split(',')
      .map((s: string) => s.trim())
      .filter(Boolean)[0] || null

    return NextResponse.json({
      found: true,
      company: {
        name: companyData.company || null,
        city: companyData.city || null,
        zip: companyData.zip || null,
        street: companyData.street || null,
        number: companyData.number || null,
        phone: companyData.phone || null,
        www: firstWww
      },
      searchId: insertedSearch?.id,
      message: 'Phone number found!'
    })
    
  } catch (error) {
    console.error('Lookup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}