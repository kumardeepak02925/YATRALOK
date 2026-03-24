// Check database contents directly
import mysql from 'mysql2/promise';

const dbConfig = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'Deepak@123',
  database: 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

async function checkDatabase() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('🔗 Connected to yatralok database\n');
    
    // Check digital_ids table
    console.log('📊 Checking digital_ids table...');
    const [digitalIds] = await connection.execute('SELECT * FROM digital_ids ORDER BY created_at DESC');
    console.log(`Found ${digitalIds.length} digital ID(s):`);
    digitalIds.forEach((id, index) => {
      console.log(`   ${index + 1}. ID: ${id.id}`);
      console.log(`      Phone: ${id.phone}`);
      console.log(`      Aadhaar: ${id.aadhaar}`);
      console.log(`      Digital ID: ${id.digital_id}`);
      console.log(`      Created: ${id.created_at}`);
      console.log('');
    });
    
    // Check trips table
    console.log('📊 Checking trips table...');
    const [trips] = await connection.execute('SELECT * FROM trips ORDER BY created_at DESC');
    console.log(`Found ${trips.length} trip(s):`);
    trips.forEach((trip, index) => {
      console.log(`   ${index + 1}. ID: ${trip.id}`);
      console.log(`      Name: ${trip.name}`);
      console.log(`      Route: ${trip.origin} → ${trip.destination}`);
      console.log(`      Phone: ${trip.phone}`);
      console.log(`      Digital ID: ${trip.digital_id}`);
      console.log(`      Dates: ${trip.start_date} to ${trip.end_date}`);
      console.log(`      Purpose: ${trip.purpose}`);
      console.log(`      Created: ${trip.created_at}`);
      console.log('');
    });
    
    // Check table structure
    console.log('📋 Table structures:');
    console.log('\ndigital_ids table:');
    const [digitalIdsStructure] = await connection.execute('DESCRIBE digital_ids');
    console.table(digitalIdsStructure);
    
    console.log('\ntrips table:');
    const [tripsStructure] = await connection.execute('DESCRIBE trips');
    console.table(tripsStructure);
    
    await connection.end();
    console.log('\n✅ Database check complete!');
    
  } catch (error) {
    console.error('❌ Database check failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure MySQL is running');
    console.log('2. Check if yatralok database exists');
    console.log('3. Verify MySQL credentials');
    console.log('4. Update password in this file if needed');
  }
}

checkDatabase();


