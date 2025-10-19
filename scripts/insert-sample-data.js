const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Function to generate random bigint IDs
function generateRandomId() {
  return Math.floor(Math.random() * 1000000000000000);
}

async function insertSampleData() {
  console.log('Inserting sample data into companies table...');
  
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
    
    // Sample data to insert
    const sampleCompanies = [
      {
        id: generateRandomId(),
        company: 'Acme Corp',
        city: 'New York',
        zip: '10001',
        street: '5th Avenue',
        number: '101',
        phone: '1234567890, +1 234 567 890',
        www: 'https://acme.com, https://shop.acme.com'
      },
      {
        id: generateRandomId(),
        company: 'Globex LLC',
        city: 'Los Angeles',
        zip: '90001',
        street: 'Sunset Blvd',
        number: '202',
        phone: '9876543210',
        www: 'https://globex.com'
      },
      {
        id: generateRandomId(),
        company: 'Initech',
        city: 'Chicago',
        zip: '60601',
        street: 'Lake Shore Dr',
        number: '303',
        phone: '5551234567, 555-123-4567',
        www: 'https://initech.example'
      }
    ];
    
    // Insert sample data
    const { data, error } = await supabase
      .from('companies')
      .insert(sampleCompanies);
    
    if (error) {
      console.error('Error inserting sample data:', error.message);
      process.exit(1);
    }
    
    console.log('✅ Sample data inserted successfully!');
    console.log('Inserted companies:', sampleCompanies);
  } catch (error) {
    console.error('Unexpected error:', error);
    process.exit(1);
  }
}

insertSampleData();