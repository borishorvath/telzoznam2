import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

// This is a one-time setup endpoint to create an admin user
// Should be disabled after first use for security
export async function POST(request: NextRequest) {
  return handleAdminSetup(request)
}

// Also handle GET for easier testing in development
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { error: 'GET method only available in development' },
      { status: 403 }
    )
  }
  return handleAdminSetup(request)
}

async function handleAdminSetup(request: NextRequest) {
  try {
    // For GET requests in development, skip the body parsing
    let setupKey = null
    
    if (request.method === 'POST') {
      try {
        const body = await request.json()
        setupKey = body.setupKey
      } catch (e) {
        // Body parsing failed, continue anyway in development
      }
    }
    
    if (process.env.NODE_ENV === 'production' && setupKey !== process.env.ADMIN_SETUP_KEY) {
      return NextResponse.json(
        { error: 'Unauthorized - setup key required in production' },
        { status: 401 }
      )
    }

    const supabase = getServiceRoleSupabase()
    
    const adminEmail = 'admin@phonefinder.sk'
    const adminPassword = 'Admin123!@#'
    
    // Create admin user with service role (bypasses email confirmation)
    const { data, error } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        role: 'admin'
      }
    })
    
    if (error) {
      console.error('Error creating admin user:', error)
      return NextResponse.json(
        { error: `Failed to create admin user: ${error.message}` },
        { status: 500 }
      )
    }
    
    console.log('✅ Admin user created successfully!')
    
    return NextResponse.json({
      success: true,
      message: 'Admin user created successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
        role: 'admin'
      },
      credentials: {
        email: adminEmail,
        password: adminPassword,
        note: 'Please change password after first login'
      }
    })
    
  } catch (error) {
    console.error('Setup admin error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}