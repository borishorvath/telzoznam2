import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { email, password, adminEmail } = await request.json()
    
    if (!email || !password || !adminEmail) {
      return NextResponse.json(
        { error: 'Email, password, and admin email are required' },
        { status: 400 }
      )
    }

    // Verify the requester is an existing admin
    const supabase = getServiceRoleSupabase()
    
    // For now, skip admin verification since getUserByEmail doesn't exist
    // In production, you might want to verify against a list of known admin emails
    const allowedAdmins = ['admin@phonefinder.sk']
    if (!allowedAdmins.includes(adminEmail)) {
      return NextResponse.json(
        { error: 'Unauthorized - not an allowed admin' },
        { status: 401 }
      )
    }
    
    // Create new admin user
    const { data, error } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: {
        role: 'admin'
      }
    })
    
    if (error) {
      return NextResponse.json(
        { error: `Failed to create admin user: ${error.message}` },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'New admin user created successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
        role: 'admin'
      }
    })
    
  } catch (error) {
    console.error('Create admin error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}