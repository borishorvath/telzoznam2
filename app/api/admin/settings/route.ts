import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'
import { clearPriceCache } from '@/lib/utils/price'

// Helper function to convert key-value rows to settings object
function convertToSettingsObject(settingsRows: any[]) {
  const settings: any = {}
  
  for (const row of settingsRows) {
    switch (row.setting_key) {
      case 'price':
        settings.price = parseFloat(row.setting_value)
        break
      case 'admin_email':
        settings.adminEmail = row.setting_value
        break
      case 'search_sources':
        try {
          const parsed = JSON.parse(row.setting_value)
          settings.searchSources = Array.isArray(parsed) ? parsed : []
        } catch {
          settings.searchSources = []
        }
        break
    }
    
    // Always take the latest updated_at
    if (!settings.updatedAt || new Date(row.updated_at) > new Date(settings.updatedAt)) {
      settings.updatedAt = row.updated_at
    }
  }
  
  return settings
}

export async function GET(request: NextRequest) {
  try {
    const supabase = getServiceRoleSupabase()
    
    // Get all settings from key-value table
    const { data: settingsRows, error } = await supabase
      .from('settings')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching settings:', error)
      return NextResponse.json(
        { error: 'Failed to fetch settings' },
        { status: 500 }
      )
    }

    // If no settings exist, create defaults
    if (!settingsRows || settingsRows.length === 0) {
      const { data: newPriceSetting, error: createError } = await supabase
        .from('settings')
        .insert([{ setting_key: 'price', setting_value: '4.90' }])
        .select()
        .single()

      if (createError) {
        console.error('Error creating default settings:', createError)
        return NextResponse.json(
          { error: 'Failed to create default settings' },
          { status: 500 }
        )
      }

      return NextResponse.json({ 
        settings: { 
          price: 4.90,
          updatedAt: newPriceSetting.updated_at
        } 
      })
    }

    const settings = convertToSettingsObject(settingsRows)
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings GET API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { price, adminEmail, searchSources } = await request.json()

    // Validate price if provided
    if (price !== undefined && (typeof price !== 'number' || price <= 0)) {
      return NextResponse.json(
        { error: 'Invalid price value' },
        { status: 400 }
      )
    }

    // Validate admin email if provided
    if (adminEmail !== undefined && adminEmail !== null && adminEmail !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    const supabase = getServiceRoleSupabase()
    const upsertOperations = []

    // Handle price update using upsert
    if (price !== undefined) {
      upsertOperations.push({
        setting_key: 'price',
        setting_value: price.toString(),
        updated_at: new Date().toISOString()
      })
    }

    // Handle admin email update using upsert
    if (adminEmail !== undefined) {
      upsertOperations.push({
        setting_key: 'admin_email',
        setting_value: adminEmail || '',
        updated_at: new Date().toISOString()
      })
    }

    // Handle search sources (array of strings: ['contacts','companies'])
    if (searchSources !== undefined) {
      if (!Array.isArray(searchSources)) {
        return NextResponse.json(
          { error: 'searchSources must be an array' },
          { status: 400 }
        )
      }
      const allowed = ['contacts', 'companies']
      const filtered = searchSources.filter((s: any) => allowed.includes(s))
      upsertOperations.push({
        setting_key: 'search_sources',
        setting_value: JSON.stringify(filtered),
        updated_at: new Date().toISOString()
      })
    }

    // Use single upsert operation for all settings
    if (upsertOperations.length > 0) {
      const { error: upsertError } = await supabase
        .from('settings')
        .upsert(upsertOperations, {
          onConflict: 'setting_key',
          ignoreDuplicates: false
        })

      if (upsertError) {
        console.error('Error upserting settings:', upsertError)
        return NextResponse.json(
          { error: 'Failed to update settings' },
          { status: 500 }
        )
      }
    }

    // Clear price cache to ensure fresh data on next request
    clearPriceCache()

    // Get updated settings to return (single query)
    const { data: settingsRows, error: fetchError } = await supabase
      .from('settings')
      .select('*')
      .in('setting_key', ['price', 'admin_email', 'search_sources'])
      .order('updated_at', { ascending: false })

    if (fetchError) {
      console.error('Error fetching updated settings:', fetchError)
      return NextResponse.json(
        { error: 'Settings updated but failed to fetch updated data' },
        { status: 500 }
      )
    }

    const settings = convertToSettingsObject(settingsRows || [])
    
    let message = 'Settings updated successfully'
    if (price !== undefined && adminEmail !== undefined && searchSources !== undefined) {
      message = 'Price, admin email and search sources updated successfully'
    } else if (price !== undefined && adminEmail !== undefined) {
      message = 'Price and admin email updated successfully'
    } else if (price !== undefined) {
      message = 'Price updated successfully'
    } else if (adminEmail !== undefined) {
      message = 'Admin email updated successfully'
    } else if (searchSources !== undefined) {
      message = 'Search sources updated successfully'
    }

    return NextResponse.json({ 
      success: true, 
      settings,
      message
    })
  } catch (error) {
    console.error('Settings POST API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}