import mysql from 'mysql2/promise';

// Database connection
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

async function fixDatabaseSchema() {
  try {
    console.log('🔍 Checking current digital_ids table structure...');
    
    // Check current table structure
    const [columns] = await pool.execute(`
      SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_KEY, EXTRA
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'yatralok' 
      AND TABLE_NAME = 'digital_ids'
      ORDER BY ORDINAL_POSITION
    `);
    
    console.log('📋 Current digital_ids table structure:');
    columns.forEach(col => {
      console.log(`   ${col.COLUMN_NAME}: ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}, Default: ${col.COLUMN_DEFAULT || 'None'}, Key: ${col.COLUMN_KEY}, Extra: ${col.EXTRA}`);
    });
    
    // Check if tourist_id column exists
    const touristIdColumn = columns.find(col => col.COLUMN_NAME === 'tourist_id');
    
    if (!touristIdColumn) {
      console.log('❌ tourist_id column does not exist. Adding it...');
      
      // Add tourist_id column
      await pool.execute(`
        ALTER TABLE digital_ids 
        ADD COLUMN tourist_id INT NOT NULL AFTER phone
      `);
      
      console.log('✅ Added tourist_id column');
    } else {
      console.log('✅ tourist_id column exists');
      
      // Check if it allows NULL values
      if (touristIdColumn.IS_NULLABLE === 'YES') {
        console.log('⚠️  tourist_id allows NULL values. Updating to NOT NULL...');
        
        // First, set a default value for existing NULL records
        await pool.execute(`
          UPDATE digital_ids 
          SET tourist_id = 1 
          WHERE tourist_id IS NULL
        `);
        
        // Then make the column NOT NULL
        await pool.execute(`
          ALTER TABLE digital_ids 
          MODIFY COLUMN tourist_id INT NOT NULL
        `);
        
        console.log('✅ Updated tourist_id to NOT NULL');
      }
    }
    
    // Add foreign key constraint if it doesn't exist
    console.log('🔍 Checking for foreign key constraint...');
    const [constraints] = await pool.execute(`
      SELECT CONSTRAINT_NAME, CONSTRAINT_TYPE
      FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS 
      WHERE TABLE_SCHEMA = 'yatralok' 
      AND TABLE_NAME = 'digital_ids'
      AND CONSTRAINT_TYPE = 'FOREIGN KEY'
    `);
    
    const hasForeignKey = constraints.some(constraint => 
      constraint.CONSTRAINT_NAME.includes('tourist_id')
    );
    
    if (!hasForeignKey) {
      console.log('🔗 Adding foreign key constraint...');
      
      try {
        await pool.execute(`
          ALTER TABLE digital_ids 
          ADD CONSTRAINT fk_digital_ids_tourist_id 
          FOREIGN KEY (tourist_id) REFERENCES tourist_table(Sno) ON DELETE CASCADE
        `);
        console.log('✅ Added foreign key constraint');
      } catch (error) {
        console.log('⚠️  Could not add foreign key constraint:', error.message);
        console.log('   This might be because tourist_table doesn\'t exist or has different structure');
      }
    } else {
      console.log('✅ Foreign key constraint already exists');
    }
    
    // Show final table structure
    console.log('\n📋 Final digital_ids table structure:');
    const [finalColumns] = await pool.execute(`
      SELECT COLUMN_NAME, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_KEY, EXTRA
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = 'yatralok' 
      AND TABLE_NAME = 'digital_ids'
      ORDER BY ORDINAL_POSITION
    `);
    
    finalColumns.forEach(col => {
      console.log(`   ${col.COLUMN_NAME}: ${col.IS_NULLABLE === 'YES' ? 'NULL' : 'NOT NULL'}, Default: ${col.COLUMN_DEFAULT || 'None'}, Key: ${col.COLUMN_KEY}, Extra: ${col.EXTRA}`);
    });
    
    console.log('\n✅ Database schema fix completed!');
    
  } catch (error) {
    console.error('❌ Error fixing database schema:', error);
  } finally {
    await pool.end();
  }
}

fixDatabaseSchema();
