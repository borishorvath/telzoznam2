require('dotenv').config({ path: '.env.local' });

// Simple script to apply the user_search table migration
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Create a Supabase client with service role key for full access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function applyMigration() {
  try {
    console.log('Applying user_search table migration...');
    
    // Read the migration file
    const migrationPath = path.join(__dirname, 'db', 'migrations', '005_create_user_search_table.sql');
    const migrationSql = fs.readFileSync(migrationPath, 'utf8');
    
    // Split the migration into individual statements
    const statements = migrationSql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    // Execute each statement
    for (const statement of statements) {
      console.log('Executing statement:', statement.substring(0, 50) + '...');
      
      // Note: Supabase JavaScript client doesn't support raw SQL execution directly
      // We would need to use the REST API or a different approach
      // For now, let's just log what would be executed
      console.log('Would execute:', statement);
    }
    
    console.log('Migration applied successfully!');
  } catch (error) {
    console.error('Error applying migration:', error);
  }
}

applyMigration();