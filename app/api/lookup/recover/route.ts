import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const searchId = searchParams.get('id')
    
    if (!searchId) {
      return NextResponse.json(
        { error: 'Search ID is required' },
        { status: 400 }
      )
    }
    
    const supabase = getServiceRoleSupabase()
    
    // Fetch the search record
    const { data: search, error } = await supabase
      .from('user_search')
      .select('id, phone_number, email, found, status, searched_at')
      .eq('id', searchId)
      .single()
    
    if (error || !search) {
      return NextResponse.json(
        { error: 'Search not found' },
        { status: 404 }
      )
    }
    
    // Check if the search is still valid (less than 24 hours old)
    const searchDate = new Date(search.searched_at)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
    
    if (searchDate < twentyFourHoursAgo) {
      return NextResponse.json(
        { error: 'This search has expired. Please start a new search.' },
        { status: 410 } // 410 Gone
      )
    }
    
    // Check if already paid
    if (search.status === 'paid') {
      return NextResponse.json(
        { error: 'This order has already been completed.' },
        { status: 400 }
      )
    }
    
    // Return the search details for recovery
    return NextResponse.json({
      id: search.id,
      phone_number: search.phone_number,
      email: search.email,
      found: search.found,
      message: 'Search recovered successfully'
    })
    
  } catch (error) {
    console.error('Error recovering search:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
