const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/auth';

async function testLoginResponse() {
  console.log('🧪 Testing Login API Response Structure...\n');

  try {
    // Test login with known credentials
    const loginResponse = await axios.post(`${API_BASE_URL}/login`, {
      uniqueId: 'USER001',
      password: 'password123'
    });

    console.log('✅ Login Response Status:', loginResponse.status);
    console.log('📋 Response Structure:');
    console.log(JSON.stringify(loginResponse.data, null, 2));

    // Check if mobile and agency fields are present
    const userData = loginResponse.data.data?.user;
    if (userData) {
      console.log('\n🔍 User Data Analysis:');
      console.log('   - Has mobile field:', 'mobile' in userData);
      console.log('   - Has agency field:', 'agency' in userData);
      console.log('   - Mobile value:', userData.mobile);
      console.log('   - Agency value:', userData.agency);
      console.log('   - All user fields:', Object.keys(userData));
    }

    // Test refresh token
    if (loginResponse.data.data?.refreshToken) {
      console.log('\n🔄 Testing Refresh Token Response...');
      const refreshResponse = await axios.post(`${API_BASE_URL}/refresh`, {
        refreshToken: loginResponse.data.data.refreshToken
      });

      console.log('✅ Refresh Response Status:', refreshResponse.status);
      console.log('📋 Refresh Response Structure:');
      console.log(JSON.stringify(refreshResponse.data, null, 2));

      // Check refresh response user data
      const refreshUserData = refreshResponse.data.data?.user;
      if (refreshUserData) {
        console.log('\n🔍 Refresh User Data Analysis:');
        console.log('   - Has mobile field:', 'mobile' in refreshUserData);
        console.log('   - Has agency field:', 'agency' in refreshUserData);
        console.log('   - Mobile value:', refreshUserData.mobile);
        console.log('   - Agency value:', refreshUserData.agency);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
}

testLoginResponse();
