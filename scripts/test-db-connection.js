const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testDbConnection() {
  console.log('Testing database connection and lookup functionality...');
  
  // Check if required environment variables are set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    console.error('Missing Supabase environment variables. Please check your .env.local file.');
    console.error('Required variables: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }
  
  try {
    // Create Supabase client with anon key (for RLS testing)
    const supabaseAnon = createClient(supabaseUrl, supabaseAnonKey);
    
    // Create Supabase client with service role key (to bypass RLS)
    const supabaseService = createClient(supabaseUrl, supabaseServiceKey);
    
    // Test database connection with service role key
    const { count: serviceCount, error: serviceError } = await supabaseService
      .from('companies')
      .select('*', { count: 'exact', head: true });
    
    if (serviceError) {
      console.error('Error connecting to database with service role key:', serviceError.message);
      process.exit(1);
    }
    
    console.log(`✅ Successfully connected to database with service role key`);
    console.log(`📊 Found ${serviceCount} companies in the database with service role key`);
    
    // Test database connection with anon key (RLS)
    const { count: anonCount, error: anonError } = await supabaseAnon
      .from('companies')
      .select('*', { count: 'exact', head: true });
    
    if (anonError) {
      console.error('Error connecting to database with anon key:', anonError.message);
    } else {
      console.log(`✅ Successfully connected to database with anon key`);
      console.log(`📊 Found ${anonCount} companies in the database with anon key`);
    }
    
    // If we have companies, try to look up a sample one
    if (serviceCount && serviceCount > 0) {
      console.log('\n🔍 Testing lookup functionality...');
      
      // Get a sample company from the database
      const { data, error: selectError } = await supabaseService
        .from('companies')
        .select('company, phone, city')
        .limit(1);
      
      if (selectError) {
        console.error('Error fetching sample company:', selectError.message);
      } else if (data && data.length > 0) {
        const sample = data[0];
        console.log(`Sample company: ${sample.company} (phones: ${sample.phone || 'n/a'})`);
        const normalize = (v) => (v || '').replace(/\D+/g, '');
        const firstToken = String(sample.phone || '')
          .split(',')
          .map((s) => normalize(s).trim())
          .filter(Boolean)[0];
        if (!firstToken) {
          console.log('No phone token found to test.');
        } else {
          const { data: lookupData, error: lookupError } = await supabaseAnon
            .from('companies')
            .select('company, city, phone')
            .ilike('phone', `%${firstToken}%`);
          if (lookupError) {
            console.error('Error looking up company with anon key:', lookupError.message);
          } else {
            const exact = (lookupData || []).find((row) => {
              const parts = String(row.phone || '')
                .split(',')
                .map((s) => normalize(s).trim())
                .filter(Boolean);
              return parts.includes(firstToken);
            });
            if (exact) {
              console.log(`✅ Lookup successful with anon key: ${exact.company} from ${exact.city || 'unknown city'}`);
            } else {
              console.log('No exact token match among candidates.');
            }
          }
        }
      }
    }
    
    console.log('\n✅ All tests completed successfully!');
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

testDbConnection();