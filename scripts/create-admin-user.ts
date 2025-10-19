import { getBrowserSupabase } from '../lib/supabase/client'

// This is a setup script to create an admin user
// Run this ONCE to create the admin account
async function createAdminUser() {
  const supabase = getBrowserSupabase()
  
  const adminEmail = 'admin@phonefinder.sk'
  const adminPassword = 'Admin123!@#'
  
  console.log('Creating admin user...')
  
  try {
    const { data, error } = await supabase.auth.signUp({
      email: adminEmail,
      password: adminPassword,
      options: {
        data: {
          role: 'admin'
        }
      }
    })
    
    if (error) {
      console.error('Error creating admin user:', error.message)
      return
    }
    
    console.log('✅ Admin user created successfully!')
    console.log('Email:', adminEmail)
    console.log('Password:', adminPassword)
    console.log('User ID:', data.user?.id)
    
    // Note: The user might need to confirm email depending on Supabase settings
    if (!data.session) {
      console.log('📧 Please check email for confirmation link (if email confirmation is enabled)')
    }
    
  } catch (error) {
    console.error('Unexpected error:', error)
  }
}

// Only run if this file is executed directly
if (typeof window !== 'undefined') {
  createAdminUser()
}

export { createAdminUser }