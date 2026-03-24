const mysql = require('mysql2/promise');

// Database configuration for yatralok database
const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'Deepak@123', // Add your MySQL password here if needed
  database: 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function clearTrips() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to yatralok database');
    
    // Clear all trips
    await connection.execute('DELETE FROM trips');
    console.log('✅ All trips cleared from database');
    
    // Clear all digital IDs (optional - uncomment if you want to clear these too)
    // await connection.execute('DELETE FROM digital_ids');
    // console.log('✅ All digital IDs cleared from database');
    
    // Show current counts
    const [tripCount] = await connection.execute('SELECT COUNT(*) as count FROM trips');
    const [digitalIdCount] = await connection.execute('SELECT COUNT(*) as count FROM digital_ids');
    
    console.log(`📊 Current database state:`);
    console.log(`   - Trips: ${tripCount[0].count}`);
    console.log(`   - Digital IDs: ${digitalIdCount[0].count}`);
    
    await connection.end();
    console.log('✅ Database cleared successfully!');
    
  } catch (error) {
    console.error('❌ Error clearing database:', error.message);
  }
}

clearTrips();


