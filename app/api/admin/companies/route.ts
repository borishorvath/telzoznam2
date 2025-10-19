import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100)
    const search = searchParams.get('search')

    let query = supabase
      .from('companies')
      .select('*', { count: 'exact' })

    if (search) {
      const searchTerm = search.trim()
      const isNumeric = /^\d+$/.test(searchTerm)

      if (isNumeric) {
        const conditions: string[] = []
        conditions.push(`id.eq.${searchTerm}`)
        conditions.push(`phone.ilike.%${searchTerm}%`)
        conditions.push(`company.ilike.%${searchTerm}%`)
        conditions.push(`city.ilike.%${searchTerm}%`)
        conditions.push(`zip.ilike.%${searchTerm}%`)
        query = query.or(conditions.join(','))
      } else {
        query = query.or(`company.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%,zip.ilike.%${searchTerm}%,street.ilike.%${searchTerm}%`)
      }
    }

    const from = (page - 1) * limit
    const to = from + limit - 1

    query = query.order('id', { ascending: false }).range(from, to)

    const { data, error, count } = await query

    if (error) {
      return NextResponse.json({ error: 'Failed to fetch companies' }, { status: 500 })
    }

    const transformed = (data || []).map((r) => ({
      id: r.id,
      company: r.company,
      city: r.city,
      zip: r.zip,
      street: r.street,
      number: r.number,
      phone: r.phone,
      www: r.www,
    }))

    return NextResponse.json({
      data: transformed,
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    const body = await request.json()

    const { id, company, city, zip, street, number, phone, www } = body

    if (!id || !company) {
      return NextResponse.json({ error: 'id and company are required' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('companies')
      .insert({
        id,
        company: company || null,
        city: city || null,
        zip: zip || null,
        street: street || null,
        number: number || null,
        phone: phone || null,
        www: www || null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to create company' }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    const body = await request.json()

    const { id, company, city, zip, street, number, phone, www } = body

    if (!id) {
      return NextResponse.json({ error: 'Company ID is required' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('companies')
      .update({
        company: company || null,
        city: city || null,
        zip: zip || null,
        street: street || null,
        number: number || null,
        phone: phone || null,
        www: www || null,
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to update company' }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Company ID is required' }, { status: 400 })
    }

    const { error } = await supabase.from('companies').delete().eq('id', id)

    if (error) {
      return NextResponse.json({ error: 'Failed to delete company' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
