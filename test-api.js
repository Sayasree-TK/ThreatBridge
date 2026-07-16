/**
 * API Test Script - Verify JSON Data Flow
 * Run with: node test-api.js
 */

const BASE_URL = 'http://localhost:3000';

async function testEndpoint(name, url) {
  try {
    console.log(`\n🧪 Testing: ${name}`);
    console.log(`   URL: ${url}`);
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (response.ok && data.success) {
      console.log(`   ✅ SUCCESS - Status: ${response.status}`);
      if (data.count !== undefined) {
        console.log(`   📊 Records: ${data.count}`);
      }
      if (data.data && Array.isArray(data.data)) {
        console.log(`   📊 Items: ${data.data.length}`);
      }
      return true;
    } else {
      console.log(`   ❌ FAILED - Status: ${response.status}`);
      console.log(`   Error: ${data.error || 'Unknown error'}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ ERROR: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('🚀 ThreatBridge API Test Suite');
  console.log('================================\n');
  
  const tests = [
    // Core data endpoints
    ['Get All Users', `${BASE_URL}/api/users`],
    ['Get User by ID', `${BASE_URL}/api/users/user_001`],
    ['Get User Risk Score', `${BASE_URL}/api/users/user_003/risk`],
    
    // Alerts
    ['Get All Alerts', `${BASE_URL}/api/alerts`],
    ['Get Critical Alerts', `${BASE_URL}/api/alerts?severity=critical`],
    ['Get Open Alerts', `${BASE_URL}/api/alerts?status=open`],
    ['Get Alert by ID', `${BASE_URL}/api/alerts/alert_001`],
    
    // Transactions & Events
    ['Get All Transactions', `${BASE_URL}/api/transactions`],
    ['Get Flagged Transactions', `${BASE_URL}/api/transactions?flagged=true`],
    ['Get Cyber Events', `${BASE_URL}/api/cyber-events`],
    ['Get Unresolved Events', `${BASE_URL}/api/cyber-events?resolved=false`],
    
    // Correlations & Stats
    ['Get Threat Correlations', `${BASE_URL}/api/correlations`],
    ['Get Dashboard Stats', `${BASE_URL}/api/dashboard/stats`],
    
    // Gemini Health
    ['Get Gemini Status', `${BASE_URL}/api/health/gemini`],
  ];
  
  let passed = 0;
  let failed = 0;
  
  for (const [name, url] of tests) {
    const result = await testEndpoint(name, url);
    if (result) {
      passed++;
    } else {
      failed++;
    }
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  console.log('\n================================');
  console.log('📊 Test Results:');
  console.log(`   ✅ Passed: ${passed}`);
  console.log(`   ❌ Failed: ${failed}`);
  console.log(`   📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('================================\n');
}

// Run tests
runTests().catch(console.error);
