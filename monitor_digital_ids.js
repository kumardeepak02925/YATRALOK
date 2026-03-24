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

let lastCount = 0;

async function monitorDigitalIds() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('🔍 Starting real-time monitoring of digital_ids table...');
    console.log('📊 Press Ctrl+C to stop monitoring\n');
    
    const checkForNewIds = async () => {
      try {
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
        
        const currentCount = rows.length;
        
        if (currentCount > lastCount) {
          console.log(`\n🎉 NEW DIGITAL ID CREATED! (Total: ${currentCount})`);
          const newIds = rows.slice(0, currentCount - lastCount);
          
          newIds.forEach((row, index) => {
            console.log(`\n📋 New Digital ID #${index + 1}:`);
            console.log(`   🆔 ID: ${row.id}`);
            console.log(`   🔑 Digital ID: ${row.digital_id}`);
            console.log(`   🆔 Aadhaar: ${row.aadhaar}`);
            console.log(`   📱 Phone: ${row.phone}`);
            console.log(`   📅 Created: ${row.created_at}`);
            console.log('   ' + '─'.repeat(50));
          });
          
          lastCount = currentCount;
        } else if (currentCount > 0) {
          console.log(`📊 Current digital IDs in database: ${currentCount}`);
        }
        
      } catch (error) {
        console.error('❌ Error checking database:', error.message);
      }
    };
    
    // Check immediately
    await checkForNewIds();
    
    // Check every 2 seconds
    const interval = setInterval(checkForNewIds, 2000);
    
    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.log('\n\n🛑 Stopping monitoring...');
      clearInterval(interval);
      await connection.end();
      console.log('✅ Monitoring stopped. Goodbye!');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure MySQL is running');
    console.log('2. Check if yatralok database exists');
    console.log('3. Verify MySQL credentials');
    console.log('4. Update password in this file if needed');
  }
}

monitorDigitalIds();
