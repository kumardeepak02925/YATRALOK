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

async function fixDatabase() {
  try {
    console.log('🔧 Fixing digital_ids table...');
    
    // Check if tourist_id column exists
    const [columns] = await pool.execute(`
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'yatralok' AND TABLE_NAME = 'digital_ids' AND COLUMN_NAME = 'tourist_id'
    `);
    
    if (columns.length === 0) {
      console.log('➕ Adding tourist_id column...');
      await pool.execute(`
        ALTER TABLE digital_ids 
        ADD COLUMN tourist_id INT NOT NULL DEFAULT 1 AFTER phone
      `);
    } else {
      console.log('✅ tourist_id column exists');
    }
    
    console.log('✅ Database fixed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

fixDatabase();


