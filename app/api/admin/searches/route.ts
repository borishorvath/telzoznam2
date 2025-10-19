import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    console.log('Admin searches API called')
    
    // Use the same Supabase client as other parts of the app
    const supabase = getServiceRoleSupabase()
    
    // Get query parameters for filtering and pagination
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '100')
    const status = searchParams.get('status')
    const paymentMethod = searchParams.get('paymentMethod')
    const dateFrom = searchParams.get('dateFrom')
    const dateTo = searchParams.get('dateTo')
    const search = searchParams.get('search')

    console.log('Query params:', { page, limit, status, paymentMethod, dateFrom, dateTo, search })

    let query = supabase
      .from('user_search')
      .select('*')

    // Apply filters
    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    if (paymentMethod && paymentMethod !== 'all') {
      if (paymentMethod === 'card') {
        query = query.not('payment_intent_id', 'is', null)
      } else if (paymentMethod === 'sms') {
        // SMS payments might have a different identifier
        query = query.is('payment_intent_id', null).eq('status', 'paid')
      } else if (paymentMethod === 'none') {
        query = query.is('payment_intent_id', null).neq('status', 'paid')
      }
    }

    if (dateFrom) {
      query = query.gte('searched_at', dateFrom)
    }

    if (dateTo) {
      query = query.lte('searched_at', dateTo)
    }

    if (search) {
      query = query.or(`phone_number.ilike.%${search}%,email.ilike.%${search}%,payment_intent_id.ilike.%${search}%,order_number.ilike.%${search}%`)
    }

    // Apply pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    
    query = query
      .order('searched_at', { ascending: false })
      .range(from, to)

    const { data, error, count } = await query

    console.log('Database query result:', { dataCount: data?.length, error, count })

    if (error) {
      console.error('Database error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch search records' },
        { status: 500 }
      )
    }

    // Transform the data to match the frontend interface
    const transformedData = data?.map(record => {
      // Use the dedicated order_number column, fallback to other options
      const orderNumber = record.order_number || 
                        record.payment_intent_id || 
                        record.id?.toString().slice(-6).toUpperCase() || 
                        'N/A'
      
      return {
        id: record.id,
        orderNumber: orderNumber,
        phoneNumber: record.phone_number,
        userEmail: record.email,
        amount: record.amount_paid ? (record.amount_paid / 100) : 4.90, // Convert from cents
        status: record.status || 'pending',
        paymentMethod: record.payment_intent_id ? 'card' : (record.status === 'paid' ? 'sms' : 'none'),
        createdAt: record.searched_at,
        paidAt: record.paid_at,
        userIp: record.ip_address
      }
    }) || []

    return NextResponse.json({
      data: transformedData,
      total: count || 0,
      page,
      limit
    })

  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}