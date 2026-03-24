const mysql = require('mysql2/promise');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};

// Digital ID operations
const digitalIdService = {
  // Create a new digital ID
  create: async (digitalId, aadhaar, phone) => {
    try {
      const [result] = await pool.execute(
        'INSERT INTO digital_ids (digital_id, aadhaar, phone) VALUES (?, ?, ?)',
        [digitalId, aadhaar, phone]
      );
      return {
        success: true,
        id: result.insertId,
        digitalId,
        aadhaar,
        phone
      };
    } catch (error) {
      console.error('Error creating digital ID:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get digital ID by ID
  getById: async (digitalId) => {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM digital_ids WHERE digital_id = ?',
        [digitalId]
      );
      return {
        success: true,
        data: rows[0] || null
      };
    } catch (error) {
      console.error('Error fetching digital ID:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get digital ID by phone
  getByPhone: async (phone) => {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM digital_ids WHERE phone = ? ORDER BY created_at DESC LIMIT 1',
        [phone]
      );
      return {
        success: true,
        data: rows[0] || null
      };
    } catch (error) {
      console.error('Error fetching digital ID by phone:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

// Trip operations
const tripService = {
  // Create a new trip
  create: async (tripData) => {
    try {
      const { name, origin, destination, start_date, end_date, purpose, phone, digital_id } = tripData;
      const [result] = await pool.execute(
        'INSERT INTO trips (name, origin, destination, start_date, end_date, purpose, phone, digital_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [name, origin, destination, start_date, end_date, purpose, phone, digital_id]
      );
      return {
        success: true,
        id: result.insertId,
        ...tripData
      };
    } catch (error) {
      console.error('Error creating trip:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get trips by digital ID
  getByDigitalId: async (digitalId) => {
    try {
      const [rows] = await pool.execute(
        'SELECT * FROM trips WHERE digital_id = ? ORDER BY created_at DESC',
        [digitalId]
      );
      return {
        success: true,
        data: rows
      };
    } catch (error) {
      console.error('Error fetching trips:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get trips by phone
  getByPhone: async (phone) => {
    try {
      const [rows] = await pool.execute(
        'SELECT t.*, d.aadhaar FROM trips t JOIN digital_ids d ON t.digital_id = d.digital_id WHERE t.phone = ? ORDER BY t.created_at DESC',
        [phone]
      );
      return {
        success: true,
        data: rows
      };
    } catch (error) {
      console.error('Error fetching trips by phone:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get all trips
  getAll: async () => {
    try {
      const [rows] = await pool.execute(
        'SELECT t.*, d.aadhaar FROM trips t JOIN digital_ids d ON t.digital_id = d.digital_id ORDER BY t.created_at DESC'
      );
      return {
        success: true,
        data: rows
      };
    } catch (error) {
      console.error('Error fetching all trips:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};

module.exports = {
  pool,
  testConnection,
  digitalIdService,
  tripService
};
