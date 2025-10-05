/**
 * Test script for Teleform Users API
 * Tests the GET /api/teleform-users endpoint with various query parameters
 */

const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/teleform-users';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIzIiwidW5pcXVlSWQiOiJVU0VSMDAyIiwiZW1haWwiOiJ1c2VyMDAyQGV4YW1wbGUuY29tIiwiaWF0IjoxNzU5NjM4NjQ4LCJleHAiOjE3NTk2NDIyNDgsImF1ZCI6ImNvbnZlcmdlbnR2aWV3LXVzZXJzIiwiaXNzIjoiY29udmVyZ2VudHZpZXctcG9ydGFsIn0.avIxB9QRKLSBFifCg5mXGBARQj9WZo6NtuTi70-iNbg';

async function testTeleformUsersAPI() {
  console.log('🧪 Testing Teleform Users API');
  console.log('=' .repeat(50));
  
  const tests = [
    {
      name: 'Basic pagination (should work now)',
      params: { page: 1, limit: 10 }
    },
    {
      name: 'With search filter',
      params: { page: 1, limit: 5, search: 'test' }
    },
    {
      name: 'With status filter',
      params: { page: 1, limit: 10, status: 1 }
    },
    {
      name: 'With supervisor filter',
      params: { page: 1, limit: 10, supervisor_id: 1 }
    },
    {
      name: 'With agency filter',
      params: { page: 1, limit: 10, agency_id: 1 }
    },
    {
      name: 'With multiple filters',
      params: { page: 1, limit: 5, status: 1, supervisor_id: 1, search: 'test' }
    }
  ];

  for (let i = 0; i < tests.length; i++) {
    const test = tests[i];
    console.log(`\n${i + 1}. Testing: ${test.name}`);
    console.log('-'.repeat(40));
    console.log('Params:', test.params);
    
    try {
      const response = await axios.get(API_BASE_URL, {
        params: test.params,
        headers: { 
          'Authorization': `Bearer ${AUTH_TOKEN}`,
          'Accept': 'application/json'
        }
      });
      
      console.log('✅ Status:', response.status);
      console.log('✅ Success:', response.data.success);
      console.log('✅ Message:', response.data.message);
      if (response.data.data) {
        console.log('✅ Data count:', response.data.data.length);
      }
      if (response.data.pagination) {
        console.log('✅ Pagination:', response.data.pagination);
      }
      
    } catch (error) {
      if (error.response) {
        console.log('❌ Status:', error.response.status);
        console.log('❌ Error:', error.response.data.error || error.response.data.message);
      } else {
        console.log('❌ Error:', error.message);
      }
    }
    
    // Wait 1 second between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n' + '='.repeat(50));
  console.log('🏁 Testing completed!');
}

// Run the test
testTeleformUsersAPI().catch(console.error);
