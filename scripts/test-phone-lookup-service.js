const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function testPhoneLookupService() {
  console.log('Testing phone lookup functionality with service role key...');
  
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
    
    // Try to look up a specific phone token (string for normalization)
    const phoneNumber = '421465422206';
    
    console.log(`Looking up phone number: ${phoneNumber}`);
    
    const normalize = (v) => String(v || '').replace(/\D+/g, '')
    const token = normalize(phoneNumber)
    const { data, error } = await supabase
      .from('companies')
      .select('company, city, phone')
      .ilike('phone', `%${token}%`);
    
    if (error) {
      console.error('Error looking up phone number:', error.message);
    } else {
      const exact = (data || []).find((row) => {
        const parts = String(row.phone || '')
          .split(',')
          .map((s) => normalize(s).trim())
          .filter(Boolean)
        return parts.includes(token)
      })
      if (exact) {
        console.log('✅ Lookup successful:', { company: exact.company, city: exact.city });
      } else {
        console.log('No exact records found for this phone token.');
      }
    }
    
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

testPhoneLookupService();