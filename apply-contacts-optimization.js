require('dotenv').config({ path: '.env.local' });

// Script to apply contacts optimization migration
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Create a Supabase client with service role key for full access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function applyContactsOptimization() {
  try {
    console.log('Applying contacts optimization migration...');
    
    // Read the migration file
    const migrationPath = path.join(__dirname, 'db', 'migrations', '007_optimize_contacts_indexes.sql');
    const migrationSql = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('Migration content:', migrationSql);
    console.log('\nNOTE: This migration needs to be applied manually in Supabase SQL Editor:');
    console.log('1. Open your Supabase Dashboard');
    console.log('2. Go to SQL Editor');
    console.log('3. Copy and paste the migration content above');
    console.log('4. Run the SQL commands');
    
    console.log('\nAlternatively, if you have direct PostgreSQL access:');
    console.log('psql -d your_database_url -f db/migrations/007_optimize_contacts_indexes.sql');
    
  } catch (error) {
    console.error('Error reading migration:', error);
  }
}

applyContactsOptimization();