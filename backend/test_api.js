const fetch = require('node-fetch');

async function testAPI() {
  console.log('🧪 Testing API endpoints...\n');
  
  try {
    // Test 1: Get all trips
    console.log('1. Testing GET /api/trips');
    const tripsResponse = await fetch('http://localhost:8000/api/trips');
    const tripsData = await tripsResponse.json();
    console.log(`   Status: ${tripsResponse.status}`);
    console.log(`   Trips count: ${tripsData.data ? tripsData.data.length : 0}`);
    console.log(`   Success: ${tripsData.success}\n`);
    
    // Test 2: Test with a specific phone number
    console.log('2. Testing GET /api/trips/9876543210');
    const phoneResponse = await fetch('http://localhost:8000/api/trips/9876543210');
    const phoneData = await phoneResponse.json();
    console.log(`   Status: ${phoneResponse.status}`);
    console.log(`   Trips count: ${phoneData.data ? phoneData.data.length : 0}`);
    console.log(`   Success: ${phoneData.success}\n`);
    
    // Test 3: Test digital ID endpoint
    console.log('3. Testing GET /api/digital-id/9876543210');
    const digitalIdResponse = await fetch('http://localhost:8000/api/digital-id/9876543210');
    const digitalIdData = await digitalIdResponse.json();
    console.log(`   Status: ${digitalIdResponse.status}`);
    console.log(`   Digital ID found: ${digitalIdData.data ? 'Yes' : 'No'}`);
    console.log(`   Success: ${digitalIdData.success}\n`);
    
    console.log('✅ API tests completed!');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

testAPI();


