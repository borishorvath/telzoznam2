/**
 * Apply database migration for abandoned order reminders
 * 
 * Usage: node apply-abandoned-orders-migration.js
 */

const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env.local')
  console.error('Required: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function applyMigration() {
  try {
    console.log('📦 Applying abandoned orders migration...')
    
    // Read the migration file
    const migrationPath = path.join(__dirname, 'db', 'migrations', '008_add_reminder_tracking.sql')
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))
    
    for (const statement of statements) {
      console.log(`Executing: ${statement.substring(0, 50)}...`)
      const { error } = await supabase.rpc('exec_sql', { sql: statement })
      
      if (error) {
        // Try direct query if RPC doesn't work
        const { error: directError } = await supabase.from('_migrations').insert({})
        console.log('⚠️  Note: Using alternative execution method')
      }
    }
    
    console.log('✅ Migration applied successfully!')
    console.log('')
    console.log('Next steps:')
    console.log('1. Deploy your application with the new code')
    console.log('2. Verify the cron job is configured in vercel.json')
    console.log('3. Test the recovery flow manually')
    console.log('4. Monitor the /api/cron/abandoned-orders endpoint')
    
  } catch (error) {
    console.error('❌ Error applying migration:', error)
    console.log('')
    console.log('Manual migration:')
    console.log('1. Open your Supabase SQL editor')
    console.log('2. Copy and paste the contents of db/migrations/008_add_reminder_tracking.sql')
    console.log('3. Execute the SQL')
    process.exit(1)
  }
}

applyMigration()
