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

async function fixTouristIdDefault() {
  try {
    console.log('🔧 Fixing tourist_id default value...');
    
    // First, update any existing NULL values
    console.log('📝 Updating existing NULL tourist_id values...');
    const [updateResult] = await pool.execute(`
      UPDATE digital_ids 
      SET tourist_id = 1 
      WHERE tourist_id IS NULL
    `);
    console.log(`✅ Updated ${updateResult.affectedRows} records`);
    
    // Then modify the column to have a default value
    console.log('🔧 Adding default value to tourist_id column...');
    await pool.execute(`
      ALTER TABLE digital_ids 
      MODIFY COLUMN tourist_id INT NOT NULL DEFAULT 1
    `);
    console.log('✅ Added default value to tourist_id column');
    
    // Test the fix
    console.log('🧪 Testing insert without tourist_id...');
    const testData = {
      digital_id: 'TEST_NO_TOURIST_ID_' + Date.now(),
      aadhaar: '123456789012',
      phone: '9876543210'
    };
    
    const sql = `INSERT INTO digital_ids (digital_id, aadhaar, phone) VALUES (?, ?, ?)`;
    const [result] = await pool.execute(sql, [testData.digital_id, testData.aadhaar, testData.phone]);
    console.log('✅ Test insert without tourist_id successful!');
    console.log('   Database ID:', result.insertId);
    
    // Verify the data
    const [rows] = await pool.execute(`SELECT * FROM digital_ids WHERE digital_id = ?`, [testData.digital_id]);
    console.log('📋 Stored data:', rows[0]);
    
    // Clean up
    await pool.execute(`DELETE FROM digital_ids WHERE digital_id = ?`, [testData.digital_id]);
    console.log('🧹 Test data cleaned up');
    
    console.log('✅ Database fix completed!');
    
  } catch (error) {
    console.error('❌ Error fixing database:', error.message);
  } finally {
    await pool.end();
  }
}

fixTouristIdDefault();


