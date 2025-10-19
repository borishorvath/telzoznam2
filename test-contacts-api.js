require('dotenv').config({ path: '.env.local' });

// Test script for contacts API with pagination
async function testContactsAPI() {
  try {
    console.log('Testing contacts API...');
    
    // Test basic pagination - first page
    console.log('\n1. Testing first page (limit 10):');
    const response1 = await fetch('http://localhost:3000/api/admin/contacts?page=1&limit=10');
    const result1 = await response1.json();
    console.log('Response status:', response1.status);
    console.log('Data count:', result1.data?.length || 0);
    console.log('Total records:', result1.total || 0);
    console.log('Total pages:', result1.totalPages || 0);
    
    // Test search functionality
    console.log('\n2. Testing search functionality:');
    const response2 = await fetch('http://localhost:3000/api/admin/contacts?page=1&limit=5&search=421');
    const result2 = await response2.json();
    console.log('Search response status:', response2.status);
    console.log('Search results count:', result2.data?.length || 0);
    console.log('Search total:', result2.total || 0);
    
    // Test different page size
    console.log('\n3. Testing different page size (25):');
    const response3 = await fetch('http://localhost:3000/api/admin/contacts?page=1&limit=25');
    const result3 = await response3.json();
    console.log('Page size 25 response status:', response3.status);
    console.log('Page size 25 data count:', result3.data?.length || 0);
    
    console.log('\nAPI tests completed!');
    
  } catch (error) {
    console.error('Error testing API:', error);
    console.log('\nNote: Make sure the development server is running with: npm run dev');
  }
}

testContactsAPI();