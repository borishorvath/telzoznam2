const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function setupRLSPolicy() {
  console.log('Setting up RLS policy on contacts table...');
  
  // Check if required environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables. Please check your .env.local file.');
    console.error('Required variables: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  
  try {
    // Create Supabase client with service role key
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // Enable RLS on contacts table
    const { error: enableRlsError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;'
    });
    
    if (enableRlsError) {
      console.error('Error enabling RLS:', enableRlsError.message);
    } else {
      console.log('✅ RLS enabled on contacts table');
    }
    
    // Create policy to allow public read access
    const { error: policyError } = await supabase.rpc('exec_sql', {
      sql: `CREATE POLICY "Allow public read on contacts for lookup" 
            ON contacts FOR SELECT 
            USING (true);`
    });
    
    if (policyError) {
      console.error('Error creating RLS policy:', policyError.message);
    } else {
      console.log('✅ RLS policy created for public read access');
    }
    
    console.log('\n✅ RLS setup completed successfully!');
    
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

setupRLSPolicy();