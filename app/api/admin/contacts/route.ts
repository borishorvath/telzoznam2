import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    console.log('Admin contacts API called')
    
    const supabase = getServiceRoleSupabase()
    
    // Get query parameters for filtering and pagination
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100) // Max 100 per page
    const search = searchParams.get('search')

    console.log('Query params:', { page, limit, search })

    // Build the query with count for total records
    let query = supabase
      .from('contacts')
      .select('*', { count: 'exact' })

    // Apply search filter
    if (search) {
      const searchTerm = search.trim()
      // Try to parse as number for ID or phone search
      const isNumeric = /^\d+$/.test(searchTerm)
      
      if (isNumeric) {
        // Build multiple conditions for numeric search
        const conditions = []
        
        // Exact ID match
        conditions.push(`id.eq.${searchTerm}`)
        // Phone contact exact or partial
        conditions.push(`phone_contact.eq.${searchTerm}`)
        conditions.push(`phone_contact.ilike.%${searchTerm}%`)
        // City text
        conditions.push(`city.ilike.%${searchTerm}%`)
        
        query = query.or(conditions.join(','))
      } else {
        // Text search across key columns
        query = query.or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%`)
      }
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    
    query = query
      .order('id', { ascending: false })
      .range(from, to)

    const { data, error, count } = await query

    console.log('Database query result:', { dataCount: data?.length, error, count, from, to })

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch contacts' },
        { status: 500 }
      )
    }

    // Transform to admin Contact view
    const transformedData = data?.map(record => ({
      id: record.id,
      phoneContact: record.phone_contact,
      firstName: record.first_name,
      lastName: record.last_name,
      city: record.city
    })) || []

    return NextResponse.json({
      data: transformedData,
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit)
    })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    const body = await request.json()
    
    const { id, phoneContact, firstName, lastName, city } = body
    
    // Validate required fields
    if (!phoneContact) {
      return NextResponse.json(
        { error: 'phoneContact is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('contacts')
      .insert({
        phone_contact: phoneContact,
        first_name: firstName || null,
        last_name: lastName || null,
        city: city || null
      })
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to create contact' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    const body = await request.json()
    
    const { id, phoneContact, firstName, lastName, city } = body
    
    // Validate required fields
    if (!id) {
      return NextResponse.json(
        { error: 'Contact ID is required' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('contacts')
      .update({
        phone_contact: phoneContact || null,
        first_name: firstName || null,
        last_name: lastName || null,
        city: city || null
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to update contact' },
        { status: 500 }
      )
    }

    return NextResponse.json({ data })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    
    if (!id) {
      return NextResponse.json(
        { error: 'Contact ID is required' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('contacts')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to delete contact' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}