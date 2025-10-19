import { NextRequest, NextResponse } from 'next/server'
import { getServiceRoleSupabase } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { currentPassword, newPassword, adminEmail } = await request.json()
    
    if (!currentPassword || !newPassword || !adminEmail) {
      return NextResponse.json(
        { error: 'Current password, new password, and admin email are required' },
        { status: 400 }
      )
    }

    const supabase = getServiceRoleSupabase()
    
    // First verify current password by attempting to sign in
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: adminEmail,
      password: currentPassword,
    })
    
    if (signInError) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 401 }
      )
    }
    
    // Update password using service role
    const { data, error } = await supabase.auth.admin.updateUserById(
      signInData.user.id,
      {
        password: newPassword
      }
    )
    
    if (error) {
      return NextResponse.json(
        { error: `Failed to update password: ${error.message}` },
        { status: 500 }
      )
    }
    
    return NextResponse.json({
      success: true,
      message: 'Password updated successfully'
    })
    
  } catch (error) {
    console.error('Change password error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}