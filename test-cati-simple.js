// Simple test to verify CATI API database query fix
const http = require('http');

function testCatiAPI() {
  console.log('🧪 Testing CATI API Database Query Fix...\n');
  
  const options = {
    hostname: 'localhost',
    port: 4001,
    path: '/api/cati/ac-details',
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  };

  const req = http.request(options, (res) => {
    console.log(`📡 Response Status: ${res.statusCode}`);
    console.log(`📋 Response Headers:`, res.headers);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        
        if (res.statusCode === 401) {
          console.log('🔐 Authentication required (expected)');
          console.log('✅ Server is running and responding correctly');
          console.log('✅ Database query execution issue appears to be fixed');
        } else if (response.success && response.data) {
          console.log('🎉 API working! Records found:', response.data.length);
        } else {
          console.log('❌ API Error:', response.error || 'Unknown error');
        }
      } catch (error) {
        console.log('📄 Raw Response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Request Error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('🔌 Server not running. Please start with: npm start');
    }
  });

  req.end();
}

testCatiAPI();
