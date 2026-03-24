// Test trip creation with existing digital IDs
async function testTripCreation() {
  console.log('🧪 Testing Trip Creation with Existing Digital IDs\n');
  
  try {
    // First, get existing digital IDs
    console.log('1️⃣ Fetching existing digital IDs...');
    const digitalIdsResponse = await fetch('http://localhost:5000/api/digital-id/all');
    const digitalIdsData = await digitalIdsResponse.json();
    
    if (!digitalIdsData.success || digitalIdsData.data.length === 0) {
      console.log('❌ No digital IDs found. Please create a digital ID first.');
      return;
    }
    
    const digitalId = digitalIdsData.data[0];
    console.log(`✅ Found digital ID: ${digitalId.digital_id.substring(0, 20)}...`);
    console.log(`   Phone: ${digitalId.phone}`);
    console.log(`   Aadhaar: ${digitalId.aadhaar}\n`);
    
    // Test trip creation
    console.log('2️⃣ Testing trip creation...');
    const testTrip = {
      name: "Test Trip - " + new Date().toISOString().slice(0, 19),
      origin: "Mumbai",
      destination: "Goa",
      start_date: "2024-02-01",
      end_date: "2024-02-05",
      purpose: "Testing trip creation system",
      phone: digitalId.phone,
      digital_id: digitalId.digital_id
    };
    
    console.log('📝 Trip data:', testTrip);
    
    const response = await fetch('http://localhost:5000/api/trips', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testTrip)
    });
    
    console.log('📡 Response status:', response.status);
    const result = await response.json();
    console.log('📋 Response data:', result);
    
    if (result.success) {
      console.log('✅ Trip created successfully!');
      console.log(`   Trip ID: ${result.tripId}`);
      
      // Verify trip was stored
      console.log('\n3️⃣ Verifying trip was stored...');
      const tripsResponse = await fetch('http://localhost:5000/api/trips');
      const tripsData = await tripsResponse.json();
      
      if (tripsData.success) {
        console.log(`✅ Found ${tripsData.data.length} trip(s) in database:`);
        tripsData.data.forEach((trip, index) => {
          console.log(`   ${index + 1}. ${trip.name}: ${trip.origin} → ${trip.destination}`);
          console.log(`      Phone: ${trip.phone}, Digital ID: ${trip.digital_id.substring(0, 20)}...`);
        });
      }
    } else {
      console.log('❌ Trip creation failed:', result.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testTripCreation();