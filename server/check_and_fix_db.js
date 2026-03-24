import mysql from 'mysql2/promise';

const pool = await mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'Deepak@123',
  database: 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function checkAndFix() {
  try {
    console.log('🔍 Checking digital_ids table structure...');
    
    // Check current structure
    const [columns] = await pool.execute(`
      SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_DEFAULT, DATA_TYPE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'yatralok' AND TABLE_NAME = 'digital_ids'
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('Current structure:');
    columns.forEach(col => {
      console.log(`  ${col.COLUMN_NAME}: ${col.DATA_TYPE} ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'} Default: ${col.COLUMN_DEFAULT || 'None'}`);
    });
    
    // Check if tourist_id exists and fix it
    const touristIdColumn = columns.find(col => col.COLUMN_NAME === 'tourist_id');
    
    if (!touristIdColumn) {
      console.log('❌ tourist_id column missing, adding...');
      await pool.execute(`
        ALTER TABLE digital_ids 
        ADD COLUMN tourist_id INT NOT NULL DEFAULT 1 AFTER phone
      `);
    } else if (touristIdColumn.IS_NULLABLE === 'YES') {
      console.log('❌ tourist_id allows NULL, fixing...');
      // First update existing NULL values
      await pool.execute(`UPDATE digital_ids SET tourist_id = 1 WHERE tourist_id IS NULL`);
      // Then make it NOT NULL
      await pool.execute(`
        ALTER TABLE digital_ids 
        MODIFY COLUMN tourist_id INT NOT NULL DEFAULT 1
      `);
    } else {
      console.log('✅ tourist_id column is correct');
    }
    
    // Test insert to make sure it works
    console.log('🧪 Testing insert...');
    try {
      await pool.execute(`
        INSERT INTO digital_ids (digital_id, aadhaar, phone, tourist_id) 
        VALUES ('test123', '123456789012', '9876543210', 1)
      `);
      console.log('✅ Test insert successful');
      
      // Clean up test data
      await pool.execute(`DELETE FROM digital_ids WHERE digital_id = 'test123'`);
      console.log('✅ Test data cleaned up');
      
    } catch (testError) {
      console.error('❌ Test insert failed:', testError.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkAndFix();
