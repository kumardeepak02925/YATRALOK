import mysql from 'mysql2/promise';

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

async function verifyDigitalIds() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('🔗 Connected to yatralok database');
    console.log('📊 Checking digital_ids table...\n');
    
    // Get all digital IDs
    const [rows] = await connection.execute(`
      SELECT 
        id,
        digital_id,
        aadhaar,
        phone,
        created_at
      FROM digital_ids 
      ORDER BY created_at DESC
    `);
    
    if (rows.length === 0) {
      console.log('❌ No digital IDs found in the database');
      console.log('💡 Create a digital ID through the app to see it here');
    } else {
      console.log(`✅ Found ${rows.length} digital ID(s) in the database:\n`);
      
      rows.forEach((row, index) => {
        console.log(`📋 Digital ID #${index + 1}:`);
        console.log(`   🆔 ID: ${row.id}`);
        console.log(`   🔑 Digital ID: ${row.digital_id}`);
        console.log(`   🆔 Aadhaar: ${row.aadhaar}`);
        console.log(`   📱 Phone: ${row.phone}`);
        console.log(`   📅 Created: ${row.created_at}`);
        console.log('   ' + '─'.repeat(50));
      });
    }
    
    // Get table structure
    console.log('\n📋 Table Structure:');
    const [structure] = await connection.execute('DESCRIBE digital_ids');
    console.table(structure);
    
    await connection.end();
    console.log('\n✅ Database verification complete!');
    
  } catch (error) {
    console.error('❌ Database verification failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure MySQL is running');
    console.log('2. Check if yatralok database exists');
    console.log('3. Verify MySQL credentials');
    console.log('4. Update password in this file if needed');
  }
}

verifyDigitalIds();
