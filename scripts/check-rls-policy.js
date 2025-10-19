const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function checkRLSPolicy() {
  console.log('Checking RLS policy on contacts table...');
  
  // Check if required environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables. Please check your .env.local file.');
    console.error('Required variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  
  try {
    // Create Supabase client with service role key (to bypass RLS)
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Check if RLS is enabled on the contacts table
    const { data: rlsData, error: rlsError } = await supabase
      .from('pg_tables')
      .select('*')
      .eq('tablename', 'contacts')
      .eq('schemaname', 'public');
    
    if (rlsError) {
      console.error('Error checking RLS status:', rlsError.message);
    } else {
      console.log('RLS status check result:', rlsData);
    }
    
    // Check the RLS policies on the contacts table
    const { data: policyData, error: policyError } = await supabase
      .rpc('pg_policies')
      .select('*')
      .eq('tablename', 'contacts');
    
    if (policyError) {
      console.error('Error checking RLS policies:', policyError.message);
    } else {
      console.log('RLS policies on contacts table:', policyData);
    }
    
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

checkRLSPolicy();