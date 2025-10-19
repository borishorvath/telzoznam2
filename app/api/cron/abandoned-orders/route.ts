import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'
import { sendAbandonedOrderEmail } from '@/lib/email'

export async function GET(request: NextRequest) {
  try {
    // Verify the request is from a cron job (optional security measure)
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET
    
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const supabase = getServiceRoleSupabase()
    
    // Find searches that:
    // 1. Were created 10+ minutes ago
    // 2. Have status 'pending' (not paid)
    // 3. Were found (have owner info)
    // 4. Haven't had a reminder sent yet
    // 5. Are less than 24 hours old
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString()
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    
    const { data: abandonedSearches, error: fetchError } = await supabase
      .from('user_search')
      .select('id, email, phone_number, searched_at')
      .eq('status', 'pending')
      .eq('found', true)
      .is('reminder_sent_at', null)
      .lte('searched_at', tenMinutesAgo)
      .gte('searched_at', twentyFourHoursAgo)
    
    if (fetchError) {
      console.error('Error fetching abandoned searches:', fetchError)
      return NextResponse.json(
        { error: 'Failed to fetch abandoned searches' },
        { status: 500 }
      )
    }
    
    if (!abandonedSearches || abandonedSearches.length === 0) {
      return NextResponse.json({
        message: 'No abandoned searches found',
        processed: 0
      })
    }
    
    console.log(`Found ${abandonedSearches.length} abandoned searches to process`)
    
    // Send reminder emails
    const results = await Promise.allSettled(
      abandonedSearches.map(async (search) => {
        try {
          // Determine language from email domain or default to Slovak
          const language = search.email?.endsWith('.sk') ? 'sk' : 'sk' // Default to Slovak
          
          // Send abandoned order email
          await sendAbandonedOrderEmail(
            search.email,
            search.phone_number,
            search.id,
            language
          )
          
          // Update the search record to mark reminder as sent
          const { error: updateError } = await supabase
            .from('user_search')
            .update({
              reminder_sent_at: new Date().toISOString(),
              reminder_count: 1
            })
            .eq('id', search.id)
          
          if (updateError) {
            console.error(`Error updating search ${search.id}:`, updateError)
            throw updateError
          }
          
          console.log(`Reminder sent successfully for search ${search.id}`)
          return { success: true, searchId: search.id }
        } catch (error) {
          console.error(`Failed to send reminder for search ${search.id}:`, error)
          return { success: false, searchId: search.id, error }
        }
      })
    )
    
    const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length
    const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success)).length
    
    return NextResponse.json({
      message: 'Abandoned order reminders processed',
      total: abandonedSearches.length,
      successful,
      failed,
      results: results.map(r => 
        r.status === 'fulfilled' ? r.value : { success: false, error: r.reason }
      )
    })
    
  } catch (error) {
    console.error('Error in abandoned orders cron:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
