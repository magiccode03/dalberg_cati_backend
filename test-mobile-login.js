const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/auth';

async function testMobileLogin() {
  console.log('🧪 Testing Mobile Login API...\n');

  try {
    // Test 1: Regular login (for comparison)
    console.log('1️⃣ Testing Regular Login...');
    const regularLoginResponse = await axios.post(`${API_BASE_URL}/login`, {
      uniqueId: 'USER001',
      password: 'password123'
    });

    console.log('✅ Regular Login Status:', regularLoginResponse.status);
    console.log('📋 Regular Login Response:', {
      hasAccessToken: !!regularLoginResponse.data.data?.accessToken,
      hasRefreshToken: !!regularLoginResponse.data.data?.refreshToken,
      hasUser: !!regularLoginResponse.data.data?.user,
      userMobile: regularLoginResponse.data.data?.user?.mobile,
      userAgency: regularLoginResponse.data.data?.user?.agency
    });

    // Test 2: Mobile login with correct credentials
    console.log('\n2️⃣ Testing Mobile Login with Correct Credentials...');
    const mobileLoginResponse = await axios.post(`${API_BASE_URL}/mobile-login`, {
      uniqueId: 'USER001',
      mobile: regularLoginResponse.data.data?.user?.mobile || '8654387653' // Use the mobile from regular login
    });

    console.log('✅ Mobile Login Status:', mobileLoginResponse.status);
    console.log('📋 Mobile Login Response:', {
      hasAccessToken: !!mobileLoginResponse.data.data?.accessToken,
      hasRefreshToken: !!mobileLoginResponse.data.data?.refreshToken,
      hasUser: !!mobileLoginResponse.data.data?.user,
      userMobile: mobileLoginResponse.data.data?.user?.mobile,
      userAgency: mobileLoginResponse.data.data?.user?.agency
    });

    // Test 3: Mobile login with incorrect mobile
    console.log('\n3️⃣ Testing Mobile Login with Incorrect Mobile...');
    try {
      await axios.post(`${API_BASE_URL}/mobile-login`, {
        uniqueId: 'USER001',
        mobile: '9999999999' // Wrong mobile number
      });
      console.log('❌ Unexpected success - should have failed');
    } catch (error) {
      console.log('✅ Expected failure:', error.response?.status, error.response?.data?.message);
    }

    // Test 4: Mobile login with incorrect unique ID
    console.log('\n4️⃣ Testing Mobile Login with Incorrect Unique ID...');
    try {
      await axios.post(`${API_BASE_URL}/mobile-login`, {
        uniqueId: 'WRONG001',
        mobile: '8654387653'
      });
      console.log('❌ Unexpected success - should have failed');
    } catch (error) {
      console.log('✅ Expected failure:', error.response?.status, error.response?.data?.message);
    }

    // Test 5: Compare tokens from both login methods
    console.log('\n5️⃣ Comparing Login Methods...');
    const regularToken = regularLoginResponse.data.data?.accessToken;
    const mobileToken = mobileLoginResponse.data.data?.accessToken;
    
    console.log('📊 Token Comparison:');
    console.log('   - Regular login token length:', regularToken?.length);
    console.log('   - Mobile login token length:', mobileToken?.length);
    console.log('   - Tokens are different:', regularToken !== mobileToken);
    console.log('   - Both login methods work:', !!(regularToken && mobileToken));

  } catch (error) {
    console.error('❌ Error:', error.response ? error.response.data : error.message);
  }
}

testMobileLogin();
