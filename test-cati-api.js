const axios = require('axios');

async function testCatiAPI() {
  try {
    console.log('Testing CATI AC Details API...');
    
    const response = await axios.get('http://localhost:4001/api/cati/ac-details', {
      headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIyIiwidW5pcXVlSWQiOiJVU0VSMDAxIiwiZW1haWwiOiJ1c2VyMDAxQGV4YW1wbGUuY29tIiwiaWF0IjoxNzU5NDUxNjI0LCJleHAiOjE3NTk0NTUyMjQsImF1ZCI6ImNvbnZlcmdlbnR2aWV3LXVzZXJzIiwiaXNzIjoiY29udmVyZ2VudHZpZXctcG9ydGFsIn0.QOZgjDw5z03KmsRj94yjgAW4dWbb_8_pM9D2dlvg5Ys',
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response Status:', response.status);
    console.log('Response Data:', JSON.stringify(response.data, null, 2));
    
    if (response.data.success && response.data.data) {
      console.log(`\n✅ API working! Found ${response.data.data.length} records`);
      console.log(`Total records: ${response.data.pagination?.total || 'N/A'}`);
      console.log(`Page: ${response.data.pagination?.page || 'N/A'}`);
      console.log(`Limit: ${response.data.pagination?.limit || 'N/A'}`);
    } else {
      console.log('❌ API response indicates failure');
    }
    
  } catch (error) {
    console.error('❌ Error testing API:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.log('🔐 Authentication failed - please check your Bearer token');
    } else if (error.code === 'ECONNREFUSED') {
      console.log('🔌 Connection refused - make sure the server is running on port 4001');
    }
  }
}

testCatiAPI();
