// Test script to verify CATI API works without filters
const axios = require('axios');

async function testCatiAPIFix() {
  console.log('🧪 Testing CATI AC Details API Fix...\n');
  
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIyIiwidW5pcXVlSWQiOiJVU0VSMDAxIiwiZW1haWwiOiJ1c2VyMDAxQGV4YW1wbGUuY29tIiwiaWF0IjoxNzU5NDUxNjI0LCJleHAiOjE3NTk0NTUyMjQsImF1ZCI6ImNvbnZlcmdlbnR2aWV3LXVzZXJzIiwiaXNzIjoiY29udmVyZ2VudHZpZXctcG9ydGFsIn0.QOZgjDw5z03KmsRj94yjgAW4dWbb_8_pM9D2dlvg5Ys';
  
  try {
    console.log('1️⃣ Testing API without any filters (should return up to 50 records)...');
    const response1 = await axios.get('http://localhost:4001/api/cati/ac-details', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Status:', response1.status);
    console.log('📊 Records returned:', response1.data.data?.length || 0);
    console.log('📈 Total records:', response1.data.pagination?.total || 'N/A');
    console.log('📄 Page:', response1.data.pagination?.page || 'N/A');
    console.log('🔢 Limit:', response1.data.pagination?.limit || 'N/A');
    console.log('📋 Has data:', response1.data.data?.length > 0 ? '✅ Yes' : '❌ No');
    
    console.log('\n2️⃣ Testing API with explicit limit=100...');
    const response2 = await axios.get('http://localhost:4001/api/cati/ac-details?limit=100', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Status:', response2.status);
    console.log('📊 Records returned:', response2.data.data?.length || 0);
    console.log('🔢 Limit used:', response2.data.pagination?.limit || 'N/A');
    
    console.log('\n3️⃣ Testing API with a filter (should use default limit 10)...');
    const response3 = await axios.get('http://localhost:4001/api/cati/ac-details?ac_name=Sample', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Status:', response3.status);
    console.log('📊 Records returned:', response3.data.data?.length || 0);
    console.log('🔢 Limit used:', response3.data.pagination?.limit || 'N/A');
    
    console.log('\n🎉 All tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure to start the server first:');
      console.log('   npm start');
    }
  }
}

testCatiAPIFix();
