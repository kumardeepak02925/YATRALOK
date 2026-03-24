// Test script to verify API endpoints and database connectivity
import fetch from 'node-fetch';

const API_BASE = 'http://localhost:5000';

async function testAPIEndpoints() {
  console.log('🧪 Testing API Endpoints and Database Connectivity\n');
  
  try {
    // Test 1: Check if server is running
    console.log('1️⃣ Testing server connectivity...');
    try {
      const response = await fetch(`${API_BASE}/api/health`);
      if (response.ok) {
        console.log('✅ Server is running on port 5000\n');
      } else {
        console.log('❌ Server not responding properly\n');
        return;
      }
    } catch (error) {
      console.log('❌ Server not running. Please start with: node server/index.js\n');
      return;
    }
    
    // Test 2: Get all digital IDs
    console.log('2️⃣ Testing digital IDs endpoint...');
    try {
      const response = await fetch(`${API_BASE}/api/digital-id/all`);
      const data = await response.json();
      
      if (data.success) {
        console.log(`✅ Found ${data.data.length} digital ID(s) in database:`);
        data.data.forEach((id, index) => {
          console.log(`   ${index + 1}. Phone: ${id.phone}, Digital ID: ${id.digital_id.substring(0, 20)}...`);
        });
      } else {
        console.log('❌ No digital IDs found or error occurred');
      }
    } catch (error) {
      console.log('❌ Error fetching digital IDs:', error.message);
    }
    console.log('');
    
    // Test 3: Get all trips
    console.log('3️⃣ Testing trips endpoint...');
    try {
      const response = await fetch(`${API_BASE}/api/trips`);
      const data = await response.json();
      
      if (data.success) {
        console.log(`✅ Found ${data.data.length} trip(s) in database:`);
        data.data.forEach((trip, index) => {
          console.log(`   ${index + 1}. ${trip.name}: ${trip.origin} → ${trip.destination}`);
          console.log(`      Phone: ${trip.phone}, Digital ID: ${trip.digital_id.substring(0, 20)}...`);
        });
      } else {
        console.log('❌ No trips found or error occurred');
      }
    } catch (error) {
      console.log('❌ Error fetching trips:', error.message);
    }
    console.log('');
    
    // Test 4: Test trip creation (if we have a digital ID)
    console.log('4️⃣ Testing trip creation...');
    try {
      const digitalIdsResponse = await fetch(`${API_BASE}/api/digital-id/all`);
      const digitalIdsData = await digitalIdsResponse.json();
      
      if (digitalIdsData.success && digitalIdsData.data.length > 0) {
        const testDigitalId = digitalIdsData.data[0];
        
        const testTrip = {
          name: "Test Trip - " + new Date().toISOString().slice(0, 19),
          origin: "Mumbai",
          destination: "Goa",
          start_date: "2024-02-01",
          end_date: "2024-02-05",
          purpose: "Testing trip creation system",
          phone: testDigitalId.phone,
          digital_id: testDigitalId.digital_id
        };
        
        console.log('   Creating test trip with data:', testTrip);
        
        const createResponse = await fetch(`${API_BASE}/api/trips`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(testTrip)
        });
        
        const createResult = await createResponse.json();
        
        if (createResult.success) {
          console.log('✅ Test trip created successfully!');
          console.log(`   Trip ID: ${createResult.tripId}`);
        } else {
          console.log('❌ Failed to create test trip:', createResult.message);
        }
      } else {
        console.log('❌ No digital IDs available for testing trip creation');
      }
    } catch (error) {
      console.log('❌ Error testing trip creation:', error.message);
    }
    
    console.log('\n🎉 API testing complete!');
    console.log('\n📱 Next steps:');
    console.log('   1. Open http://localhost:5174 in your browser');
    console.log('   2. Open browser developer tools (F12)');
    console.log('   3. Go to trips section and try creating a trip');
    console.log('   4. Check the console logs for detailed information');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAPIEndpoints();


