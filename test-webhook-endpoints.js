const axios = require('axios');

const API_BASE_URL = 'http://localhost:4001/api/webhooks';

async function testWebhookEndpoints() {
  console.log('🧪 Testing Webhook Endpoints...\n');

  try {
    // Test 1: Webhook verification endpoint (POST)
    console.log('1️⃣ Testing Webhook Verification Endpoint (POST)...');
    const verifyResponse = await axios.post(`${API_BASE_URL}/verify`, {
      verification: true
    });
    console.log(`   Status: ${verifyResponse.status}`);
    console.log(`   Response: ${verifyResponse.data}`);
    if (verifyResponse.data === 'GODBLESSYOU') {
      console.log('✅ Webhook verification POST endpoint working correctly');
    } else {
      console.log('❌ Webhook verification POST endpoint not responding correctly');
    }

    // Test 1.1: Webhook verification endpoint (GET)
    console.log('\n1.1️⃣ Testing Webhook Verification Endpoint (GET)...');
    const verifyGetResponse = await axios.get(`${API_BASE_URL}/verify`);
    console.log(`   Status: ${verifyGetResponse.status}`);
    console.log(`   Response: ${verifyGetResponse.data}`);
    if (verifyGetResponse.data === 'GODBLESSYOU') {
      console.log('✅ Webhook verification GET endpoint working correctly');
    } else {
      console.log('❌ Webhook verification GET endpoint not responding correctly');
    }

    // Test 2: Health check endpoint
    console.log('\n2️⃣ Testing Health Check Endpoint...');
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log(`   Status: ${healthResponse.status}`);
    console.log(`   Success: ${healthResponse.data.success}`);
    console.log(`   Message: ${healthResponse.data.message}`);
    if (healthResponse.data.success && healthResponse.data.data.status === 'healthy') {
      console.log('✅ Health check endpoint working correctly');
    } else {
      console.log('❌ Health check endpoint not responding correctly');
    }

    // Test 3: Sample call report webhook
    console.log('\n3️⃣ Testing Call Report Webhook...');
    const sampleCallReport = {
      callId: "test_call_" + Date.now(),
      callStatus: 3,
      cType: "QC",
      DID: null,
      campId: -1,
      userId: "test_user_001",
      cNumber: "9190000XXXXX",
      masterNumCTC: null,
      masterAgent: 136,
      masterAgentNumber: "9197828XXXXX",
      masterGroupId: 0,
      firstAttended: "agent",
      ivrSTime: "2021-04-16 17:00:50",
      ivrETime: "2021-04-16 17:04:45",
      ivrDuration: 235,
      firstAnswerTime: "2021-04-16 17:00:38",
      lastHangupTime: "2021-04-16 17:04:45",
      lastFirstDuration: 247,
      talkDuration: 235,
      custAnswerSTime: "2021-04-16 17:00:50",
      custAnswerETime: "2021-04-16 17:04:45",
      custAnswerDuration: 235,
      agentOnCallDuration: 247,
      totalHoldDuration: 0,
      ivrExecuteFlow: "#2,#3,#1,HANGUP",
      HangupBySourceDetected: 0,
      forward: "false",
      totalCreditsUsed: {
        freeHit: 0,
        paidHit: 0,
        amount: 0
      },
      ivrIdArr: [176],
      aH: [136],
      aAnsH: [136],
      aHDetail: [
        {
          CTC: null,
          agentId: 136,
          groupId: 0,
          status: "answered",
          recording: "/202104/test_call_recording.wav",
          ping: "direct",
          agentNumber: "9197828XXXXX",
          visitId: "1618572632763_0",
          nodeId: "#3",
          totalRingDuration: 4,
          totalHoldDuration: 0,
          talkDuration: 235,
          talkSTime: "2021-04-16 17:00:50",
          talkETime: "2021-04-16 17:04:45",
          answerSTime: "2021-04-16 17:00:38",
          answerETime: "2021-04-16 17:04:45",
          answerDuration: 247,
          cli: "917447133300",
          retry: 0
        }
      ],
      nH: [],
      nHDetail: [],
      recordings: [
        {
          nodeid: "#3",
          visitId: "1618572632763",
          file: "/202104/test_call_recording.wav",
          time: "2021-04-16 17:00:49"
        }
      ],
      cliArr: {
        "136": ["9197828XXXXX"],
        "customer": ["9190000XXXXX"]
      }
    };

    const reportResponse = await axios.post(`${API_BASE_URL}/reports`, sampleCallReport);
    console.log(`   Status: ${reportResponse.status}`);
    console.log(`   Success: ${reportResponse.data.success}`);
    console.log(`   Message: ${reportResponse.data.message}`);
    if (reportResponse.data.success) {
      console.log('✅ Call report webhook working correctly');
    } else {
      console.log('❌ Call report webhook not working correctly');
    }

    // Test 4: Get call reports (should return the one we just created)
    console.log('\n4️⃣ Testing Get Call Reports...');
    const reportsResponse = await axios.get(`${API_BASE_URL}/reports`);
    console.log(`   Status: ${reportsResponse.status}`);
    console.log(`   Success: ${reportsResponse.data.success}`);
    console.log(`   Count: ${reportsResponse.data.data.length}`);
    if (reportsResponse.data.success && reportsResponse.data.data.length > 0) {
      console.log('✅ Get call reports working correctly');
      console.log(`   First report call ID: ${reportsResponse.data.data[0].call_id}`);
    } else {
      console.log('❌ Get call reports not working correctly');
    }

    // Test 5: Get call report by ID
    if (reportsResponse.data.success && reportsResponse.data.data.length > 0) {
      console.log('\n5️⃣ Testing Get Call Report by ID...');
      const callId = reportsResponse.data.data[0].call_id;
      const reportByIdResponse = await axios.get(`${API_BASE_URL}/reports/${callId}`);
      console.log(`   Status: ${reportByIdResponse.status}`);
      console.log(`   Success: ${reportByIdResponse.data.success}`);
      console.log(`   Call ID: ${reportByIdResponse.data.data.call_id}`);
      if (reportByIdResponse.data.success) {
        console.log('✅ Get call report by ID working correctly');
      } else {
        console.log('❌ Get call report by ID not working correctly');
      }
    }

    // Test 6: Get call status summary
    console.log('\n6️⃣ Testing Call Status Summary...');
    const summaryResponse = await axios.get(`${API_BASE_URL}/analytics/call-status-summary`);
    console.log(`   Status: ${summaryResponse.status}`);
    console.log(`   Success: ${summaryResponse.data.success}`);
    console.log(`   Summary count: ${summaryResponse.data.data.length}`);
    if (summaryResponse.data.success) {
      console.log('✅ Call status summary working correctly');
    } else {
      console.log('❌ Call status summary not working correctly');
    }

    // Test 7: Get agent performance
    console.log('\n7️⃣ Testing Agent Performance...');
    const performanceResponse = await axios.get(`${API_BASE_URL}/analytics/agent-performance`);
    console.log(`   Status: ${performanceResponse.status}`);
    console.log(`   Success: ${performanceResponse.data.success}`);
    console.log(`   Performance count: ${performanceResponse.data.data.length}`);
    if (performanceResponse.data.success) {
      console.log('✅ Agent performance working correctly');
    } else {
      console.log('❌ Agent performance not working correctly');
    }

    // Test 8: Get campaign analysis
    console.log('\n8️⃣ Testing Campaign Analysis...');
    const analysisResponse = await axios.get(`${API_BASE_URL}/analytics/campaign-analysis`);
    console.log(`   Status: ${analysisResponse.status}`);
    console.log(`   Success: ${analysisResponse.data.success}`);
    console.log(`   Analysis count: ${analysisResponse.data.data.length}`);
    if (analysisResponse.data.success) {
      console.log('✅ Campaign analysis working correctly');
    } else {
      console.log('❌ Campaign analysis not working correctly');
    }

    console.log('\n🎉 All webhook endpoint tests completed!');

  } catch (error) {
    console.error('❌ Error testing webhook endpoints:', error.response ? error.response.data : error.message);
    
    if (error.response) {
      console.log(`📡 Response Status: ${error.response.status}`);
      console.log(`📋 Response Headers: ${JSON.stringify(error.response.headers, null, 2)}`);
      console.log(`❌ Error: ${JSON.stringify(error.response.data, null, 2)}`);
    }
  }
}

testWebhookEndpoints();
