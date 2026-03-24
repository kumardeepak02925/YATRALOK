// Simple test using built-in fetch
async function testAPI() {
  console.log('🧪 Testing API Endpoints\n');
  
  try {
    // Test 1: Check server
    console.log('1️⃣ Testing server...');
    const healthResponse = await fetch('http://localhost:5000/api/health');
    if (healthResponse.ok) {
      console.log('✅ Server is running\n');
    } else {
      console.log('❌ Server not responding\n');
      return;
    }
    
    // Test 2: Get digital IDs
    console.log('2️⃣ Testing digital IDs...');
    const digitalIdsResponse = await fetch('http://localhost:5000/api/digital-id/all');
    const digitalIdsData = await digitalIdsResponse.json();
    
    if (digitalIdsData.success) {
      console.log(`✅ Found ${digitalIdsData.data.length} digital ID(s)`);
      digitalIdsData.data.forEach((id, index) => {
        console.log(`   ${index + 1}. Phone: ${id.phone}, Digital ID: ${id.digital_id.substring(0, 20)}...`);
      });
    } else {
      console.log('❌ No digital IDs found');
    }
    console.log('');
    
    // Test 3: Get trips
    console.log('3️⃣ Testing trips...');
    const tripsResponse = await fetch('http://localhost:5000/api/trips');
    const tripsData = await tripsResponse.json();
    
    if (tripsData.success) {
      console.log(`✅ Found ${tripsData.data.length} trip(s)`);
      tripsData.data.forEach((trip, index) => {
        console.log(`   ${index + 1}. ${trip.name}: ${trip.origin} → ${trip.destination}`);
        console.log(`      Phone: ${trip.phone}, Digital ID: ${trip.digital_id.substring(0, 20)}...`);
      });
    } else {
      console.log('❌ No trips found');
    }
    
    console.log('\n🎉 Test complete!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Make sure your database server is running:');
    console.log('   node server/index.js');
  }
}

testAPI();


