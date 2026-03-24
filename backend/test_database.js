const mysql = require('mysql2/promise');

// Database configuration for yatralok database
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'Deepak@123', // Add your MySQL password here
  database: 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function testDatabaseConnection() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Successfully connected to yatralok database');
    
    // Create digital_ids table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS digital_ids (
        id INT AUTO_INCREMENT PRIMARY KEY,
        digital_id VARCHAR(255) UNIQUE NOT NULL,
        aadhaar VARCHAR(20) NOT NULL,
        phone VARCHAR(15) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ digital_ids table created/verified');
    
    // Create trips table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS trips (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        origin VARCHAR(100) NOT NULL,
        destination VARCHAR(100) NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        purpose VARCHAR(255),
        phone VARCHAR(15) NOT NULL,
        digital_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (digital_id) REFERENCES digital_ids(digital_id)
      )
    `);
    console.log('✅ trips table created/verified');
    
    // Test insert and select
    console.log('✅ Database setup complete!');
    console.log('📊 Tables available in yatralok database:');
    
    const [tables] = await connection.execute('SHOW TABLES');
    tables.forEach(table => {
      console.log(`   - ${Object.values(table)[0]}`);
    });
    
    await connection.end();
    console.log('✅ Database connection closed');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure MySQL is running');
    console.log('2. Check if yatralok database exists');
    console.log('3. Verify MySQL credentials');
    console.log('4. Update password in this file if needed');
  }
}

testDatabaseConnection();


