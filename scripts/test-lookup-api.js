const http = require('http');

async function testLookupAPI() {
  console.log('Testing lookup API with non-existent number...');
  
  const data = JSON.stringify({
    phoneNumber: '0999999999', // This number should not exist in the database
    email: 'test@example.com'
  });
  
  const options = {
    hostname: 'localhost',
    port: 3004,
    path: '/api/lookup',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };
  
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        console.log('Status code:', res.statusCode);
        console.log('Response:', responseData);
        resolve();
      });
    });
    
    req.on('error', (error) => {
      console.error('Error:', error);
      reject(error);
    });
    
    req.write(data);
    req.end();
  });
}

testLookupAPI();