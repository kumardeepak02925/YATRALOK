// Test the API endpoint directly
const testData = {
  digital_id: 'API_TEST_' + Date.now(),
  aadhaar: '123456789012',
  phone: '9876543210',
  tourist_id: 1
};

console.log('🧪 Testing API endpoint...');
console.log('📝 Test data:', testData);

fetch('http://localhost:5000/api/digital-id/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(testData)
})
.then(response => {
  console.log('📡 Response status:', response.status);
  return response.json();
})
.then(data => {
  console.log('📋 Response data:', data);
})
.catch(error => {
  console.error('❌ API test failed:', error.message);
});


