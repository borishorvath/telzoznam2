require('dotenv').config({ path: '.env.local' });

// Simple test to check database connection and query
const { createClient } = require('@supabase/supabase-js');

// Create a Supabase client with service role key for full access
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testDbQuery() {
  try {
    console.log('Testing database query...');
    
    // Let's see what tables exist
    const { data: tables, error: tableError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public');
    
    if (tableError) {
      console.error('Error querying tables:', tableError);
    } else {
      console.log('Available tables:', tables.map(t => t.table_name));
    }
    
    // Let's also check the companies table
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('*')
      .limit(5);
    
    if (companiesError) {
      console.error('Error querying companies table:', companiesError);
    } else {
      console.log('Sample companies:', companies);
    }
    
    // Check if user_search table exists
    const { data: userSearches, error: userSearchError } = await supabase
      .from('user_search')
      .select('*')
      .limit(5);
    
    if (userSearchError) {
      console.log('user_search table not found or error:', userSearchError);
    } else {
      console.log('user_search table contents:', userSearches);
    }
  } catch (error) {
    console.error('Error in testDbQuery:', error);
  }
}

testDbQuery();