// Simple script to create admin user via API
const fetch = require('node-fetch')

async function createAdminUser() {
  try {
    console.log('Creating admin user...')
    
    const response = await fetch('http://localhost:3000/api/setup-admin', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    
    const result = await response.json()
    
    if (response.ok) {
      console.log('✅ Success!')
      console.log('Admin user created:', result.user)
      console.log('Login credentials:')
      console.log('Email:', result.credentials.email)
      console.log('Password:', result.credentials.password)
    } else {
      console.error('❌ Error:', result.error)
    }
    
  } catch (error) {
    console.error('❌ Failed to create admin user:', error.message)
    console.log('\n💡 Make sure the development server is running:')
    console.log('   npm run dev  or  pnpm dev')
    console.log('\nThen try running this script again.')
  }
}

createAdminUser()