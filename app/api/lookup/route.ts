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

    // Load search sources setting (default to both)
    let searchSources: string[] = ['companies', 'contacts']
    try {
      const { data: ssRow } = await supabase
        .from('settings')
        .select('setting_value')
        .eq('setting_key', 'search_sources')
        .single()
      if (ssRow && ssRow.setting_value) {
        const parsed = JSON.parse(ssRow.setting_value)
        if (Array.isArray(parsed) && parsed.length > 0) {
          searchSources = parsed.filter((s: any) => s === 'companies' || s === 'contacts')
          if (searchSources.length === 0) searchSources = ['companies', 'contacts']
        }
      }
    } catch {}
    
    // Helper to normalize numbers by stripping non-digits
    const normalize = (v: string) => (v || '').replace(/\D+/g, '')

    // Try selected sources
    let companyData: any = null
    let contactData: any = null
    let error = null

    // Helper to build variants and suffixes from a normalized phone
    const buildVariantsAndSuffixes = (np: string) => {
      let variants: string[] = [np]
      if (np.startsWith('421')) {
        const local = np.slice(3)
        variants.push(local)
        if (!local.startsWith('0')) variants.push('0' + local)
      }
      if (np.startsWith('0')) variants.push(np.slice(1))
      const suffixLengths = [12,11,10,9,8,7,6,5]
      const suffixes = new Set<string>()
      for (const v of variants) for (const L of suffixLengths) if (v.length >= L) suffixes.add(v.slice(-L))
      return { variants: Array.from(new Set(variants)), suffixes: Array.from(suffixes) }
    }

    // Helper to token-match a field that may contain multiple numbers with delimiters
    const fieldHasMatch = (raw: string, np: string, variants: string[]) => {
      const tokens = String(raw || '').split(/\D+/).filter(Boolean)
      const normalizedTokens = tokens.map(t => normalize(t)).filter(t => t.length >= 5)
      return normalizedTokens.some(tok => tok === np || variants.includes(tok))
    }

    let lastCompanyDebug: { variants: string[]; suffixes: string[]; candidates: number } = { variants: [], suffixes: [], candidates: 0 }
    // Helper to search companies
    const searchCompanies = async () => {
      for (const pattern of searchPatterns) {
        const np = normalize(pattern)
        if (!np) continue
        const { variants, suffixes } = buildVariantsAndSuffixes(np)
        let candidates: any[] = []
        // Interleaved wildcard prefilter pattern e.g. %4%2%1%...
        const interleaved = `%${np.split('').join('%')}%`
        for (const sfx of suffixes) {
          const { data, error: dbError } = await supabase
            .from('companies')
            .select('id, company, city, zip, street, number, phone, www')
            .ilike('phone', `%${sfx}%`)
            .limit(200)
          if (dbError) { error = dbError; continue }
          if (data && data.length) candidates = candidates.concat(data)
          const exact = candidates.find(row => fieldHasMatch(String(row.phone || ''), np, variants))
          if (exact) { companyData = exact; return true }
        }
        // Try interleaved wildcard prefilter
        {
          const { data } = await supabase
            .from('companies')
            .select('id, company, city, zip, street, number, phone, www')
            .ilike('phone', interleaved)
            .limit(500)
          const interExact = (data || []).find(row => fieldHasMatch(String(row.phone || ''), np, variants))
          if (interExact) { companyData = interExact; return true }
        }
        // Fallback: broad scan by last 6 digits
        if (np.length >= 6) {
          const { data: fbData } = await supabase
            .from('companies')
            .select('id, company, city, zip, street, number, phone, www')
            .ilike('phone', `%${np.slice(-6)}%`)
            .limit(500)
          const fbExact = (fbData || []).find(row => fieldHasMatch(String(row.phone || ''), np, variants))
          if (fbExact) { companyData = fbExact; return true }
        }
        // Last resort: capped scan
        const { data: scanData } = await supabase
          .from('companies')
          .select('id, company, city, zip, street, number, phone, www')
          .order('id', { ascending: false })
          .limit(1000)
        const scanExact = (scanData || []).find(row => fieldHasMatch(String(row.phone || ''), np, variants))
        if (scanExact) { companyData = scanExact; return true }
        lastCompanyDebug = { variants, suffixes, candidates: candidates.length }
      }
      return false
    }

    // Helper to search contacts
    let lastContactDebug: { variants: string[]; suffixes: string[]; candidates: number } = { variants: [], suffixes: [], candidates: 0 }
    const searchContacts = async () => {
      for (const pattern of searchPatterns) {
        const np = normalize(pattern)
        if (!np) continue

        // Build normalized variants commonly seen in SK numbers
        let variants: string[] = [np]
        if (np.startsWith('421')) {
          const local = np.slice(3)
          variants.push(local)
          if (!local.startsWith('0')) variants.push('0' + local)
        }
        if (np.startsWith('0')) variants.push(np.slice(1))

        // Create suffixes of various lengths for DB prefilter
        const suffixLengths = [12,11,10,9,8,7,6,5]
        const suffixes = new Set<string>()
        for (const v of variants) {
          for (const L of suffixLengths) {
            if (v.length >= L) suffixes.add(v.slice(-L))
          }
        }

        let candidates: any[] = []
        const interleaved = `%${np.split('').join('%')}%`

        // Suffix prefilter loop
        for (const sfx of suffixes) {
          const { data, error: dbError } = await supabase
            .from('contacts')
            .select('id, phone_contact, first_name, last_name, city')
            .ilike('phone_contact', `%${sfx}%`)
            .limit(200)
          if (dbError) { error = dbError; continue }
          if (data && data.length) candidates = candidates.concat(data)
          const exact = candidates.find(row => {
            const raw = String(row.phone_contact || '')
            const tokens = raw.split(/\D+/).filter(Boolean)
            const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
            return normalizedTokens.some(tok => tok === np || variants.includes(tok))
          })
          if (exact) { contactData = exact; return true }
        }

        // Interleaved wildcard prefilter
        {
          const { data } = await supabase
            .from('contacts')
            .select('id, phone_contact, first_name, last_name, city')
            .ilike('phone_contact', interleaved)
            .limit(500)
          const interExact = (data || []).find(row => {
            const raw = String(row.phone_contact || '')
            const tokens = raw.split(/\D+/).filter(Boolean)
            const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
            return normalizedTokens.some(tok => tok === np || variants.includes(tok))
          })
          if (interExact) { contactData = interExact; return true }
        }

        // Fallback: broad scan by last 6 digits
        if (np.length >= 6) {
          const { data: fbData } = await supabase
            .from('contacts')
            .select('id, phone_contact, first_name, last_name, city')
            .ilike('phone_contact', `%${np.slice(-6)}%`)
            .limit(500)
          const fbExact = (fbData || []).find(row => {
            const raw = String(row.phone_contact || '')
            const tokens = raw.split(/\D+/).filter(Boolean)
            const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
            return normalizedTokens.some(tok => tok === np || variants.includes(tok))
          })
          if (fbExact) { contactData = fbExact; return true }
        }

        // Last resort: capped scan
        const { data: scanData } = await supabase
          .from('contacts')
          .select('id, phone_contact, first_name, last_name, city')
          .order('id', { ascending: false })
          .limit(1000)
        const scanExact = (scanData || []).find(row => {
          const raw = String(row.phone_contact || '')
          const tokens = raw.split(/\D+/).filter(Boolean)
          const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
          return normalizedTokens.some(tok => tok === np || variants.includes(tok))
        })
        if (scanExact) { contactData = scanExact; return true }

        lastContactDebug = { variants: Array.from(new Set(variants)), suffixes: Array.from(suffixes), candidates: candidates.length }
      }
      return false
    }

    let found = false
    if (searchSources.includes('companies')) {
      found = await searchCompanies()
    }
    if (!found && searchSources.includes('contacts')) {
      found = await searchContacts()
    }
    
    // Final rescue: capped full table scan using strict normalization
    if (!companyData || !contactData) {
      const mainNp = normalize(String(phoneNumber))
      const { variants: mainVariants } = buildVariantsAndSuffixes(mainNp)
      if (!companyData && searchSources.includes('companies')) {
        const { data: allCompanies } = await supabase
          .from('companies')
          .select('id, company, city, zip, street, number, phone, www')
          .limit(5000)
        const exactC = (allCompanies || []).find(row => fieldHasMatch(String(row.phone || ''), mainNp, mainVariants))
        if (exactC) companyData = exactC
      }
      if (!contactData && searchSources.includes('contacts')) {
        const { data: allContacts } = await supabase
          .from('contacts')
          .select('id, phone_contact, first_name, last_name, city')
          .limit(5000)
        const exactCt = (allContacts || []).find(row => {
          const raw = String(row.phone_contact || '')
          const tokens = raw.split(/\D+/).filter(Boolean)
          const normalizedTokens = tokens.map((t: string) => normalize(t)).filter((t: string) => t.length >= 5)
          return normalizedTokens.some(tok => tok === mainNp || mainVariants.includes(tok))
        })
        if (exactCt) contactData = exactCt
      }
    }

    if (!companyData && !contactData) {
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
      
      const url = new URL(request.url)
      const debug = url.searchParams.get('debug') === '1'
      const notFoundPayload: any = { found: false, message: 'Phone number not found in our database' }
      if (debug) {
        notFoundPayload.debug = {
          searchSources,
          patternsTried: searchPatterns,
          contacts: lastContactDebug,
          companies: lastCompanyDebug,
        }
      }
      return NextResponse.json(notFoundPayload, { status: 404 })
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
    
    // Build response
    let payload: any = { found: true, searchId: insertedSearch?.id, message: 'Phone number found!' }
    if (companyData) {
      const firstWww = String(companyData.www || '')
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean)[0] || null
      payload.company = {
        name: companyData.company || null,
        city: companyData.city || null,
        zip: companyData.zip || null,
        street: companyData.street || null,
        number: companyData.number || null,
        phone: companyData.phone || null,
        www: firstWww
      }
    }
    if (contactData) {
      payload.contact = {
        id: contactData.id,
        phone: contactData.phone_contact,
        firstName: contactData.first_name || null,
        lastName: contactData.last_name || null,
        city: contactData.city || null,
      }
    }
    return NextResponse.json(payload)
    
  } catch (error) {
    console.error('Lookup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}