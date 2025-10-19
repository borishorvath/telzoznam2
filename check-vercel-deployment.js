const https = require('https');

// Simple script to check if the deployment is live
const checkDeployment = () => {
  const options = {
    hostname: 'telzoznam.vercel.app',
    port: 443,
    path: '/',
    method: 'GET',
    headers: {
      'User-Agent': 'Deployment-Checker/1.0'
    }
  };

  const req = https.request(options, (res) => {
    console.log(`Status Code: ${res.statusCode}`);
    console.log(`Headers: ${JSON.stringify(res.headers, null, 2)}`);
    
    if (res.statusCode === 200) {
      console.log('✅ Deployment appears to be successful!');
      console.log('Look for the "v2.4" indicator in the top-right corner of your page');
    } else {
      console.log('⚠️  Deployment may still be in progress or there was an issue');
    }
  });

  req.on('error', (error) => {
    console.error('❌ Error checking deployment:', error.message);
  });

  req.end();
};

console.log('Checking deployment status for telzoznam.vercel.app...');
checkDeployment();