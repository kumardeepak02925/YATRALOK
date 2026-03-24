import mysql from 'mysql2/promise';

const pool = await mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '',
  database: 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function testDigitalIdCreation() {
  try {
    console.log('🧪 Testing digital ID creation...');
    
    const testData = {
      digital_id: 'TEST_DID_' + Date.now(),
      aadhaar: '123456789012',
      phone: '9876543210',
      tourist_id: 1
    };
    
    console.log('📝 Test data:', testData);
    
    const sql = `INSERT INTO digital_ids (digital_id, aadhaar, phone, tourist_id) VALUES (?, ?, ?, ?)`;
    const [result] = await pool.execute(sql, [testData.digital_id, testData.aadhaar, testData.phone, testData.tourist_id]);
    
    console.log('✅ Test insert successful!');
    console.log('   Database ID:', result.insertId);
    
    // Verify the data was stored
    const [rows] = await pool.execute(`SELECT * FROM digital_ids WHERE digital_id = ?`, [testData.digital_id]);
    console.log('📋 Stored data:', rows[0]);
    
    // Clean up test data
    await pool.execute(`DELETE FROM digital_ids WHERE digital_id = ?`, [testData.digital_id]);
    console.log('🧹 Test data cleaned up');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await pool.end();
  }
}

testDigitalIdCreation();


