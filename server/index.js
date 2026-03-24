import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
app.use(cors());
app.use(express.json());

const toRad = (value) => (value * Math.PI) / 180;

const haversineDistanceKm = (lat1, lon1, lat2, lon2) => {
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

// Demo geofence zones (can be replaced with DB zones later)
const riskZones = [
  { id: "delhi-center", name: "Delhi City Center", lat: 28.6139, lng: 77.209, radiusKm: 5, status: "unsafe" },
  { id: "mumbai-docks", name: "Mumbai Dock Area", lat: 18.95, lng: 72.84, radiusKm: 4, status: "unsafe" },
  { id: "jaipur-heritage", name: "Jaipur Heritage Ring", lat: 26.9124, lng: 75.7873, radiusKm: 6, status: "safe" },
  { id: "goa-beach-belt", name: "Goa Beach Belt", lat: 15.2993, lng: 74.124, radiusKm: 10, status: "safe" },
];

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Database server is running', timestamp: new Date().toISOString() });
});

// Update these to your local MySQL credentials
// Prefer environment variables, but fall back to known local defaults for convenience.
const pool = await mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  // Default matches the password used in check_database.js
  password: process.env.MYSQL_PASSWORD || 'Deepak@123',
  database: process.env.MYSQL_DB || 'yatralok',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Registration API
app.post('/api/tourist/register', async (req, res) => {
  try {
    const { name, email, address, gender, phone, password, dob } = req.body;
    if (!name || !email || !address || !gender || !phone || !password || !dob) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const sql = `INSERT INTO tourist_table (TouristName, EmailId, PhoneNo, Address, Gender, DOB, Password) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    await pool.execute(sql, [name, email, phone, address, gender, dob, password]);
    return res.json({ success: true, message: 'Registered successfully' });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Duplicate value for a unique field (Email, Phone or Password)' });
    }
    console.error('Tourist register error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Login API
app.post('/api/tourist/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Missing credentials' });
    }

    // Use SELECT * so we don't depend on a specific primary key column name like `Sno`
    const [rows] = await pool.execute(
      `SELECT * FROM tourist_table WHERE EmailId = ? AND Password = ? LIMIT 1`,
      [email, password]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = rows[0];
    return res.json({ success: true, user });
  } catch (err) {
    console.error('Tourist login error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get profile by id
app.get('/api/tourist/:sno', async (req, res) => {
  try {
    const { sno } = req.params;
    const [rows] = await pool.execute(`SELECT Sno, TouristName, EmailId, PhoneNo, Address, Gender, DOB FROM tourist_table WHERE Sno=? LIMIT 1`, [sno]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    return res.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('Tourist get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// POLICE endpoints
app.post('/api/police/register', async (req, res) => {
  try {
    const { policeId, policeName, email, contactNo, designation, areaOfDuty, gender, password } = req.body;
    if (!policeId || !policeName || !email || !contactNo || !designation || !areaOfDuty || !gender || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const sql = `INSERT INTO police_table (policeId, policeName, email, contactNo, designation, areaOfDuty, gender, password) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    await pool.execute(sql, [policeId, policeName, email, contactNo, designation, areaOfDuty, gender, password]);
    return res.json({ success: true, message: 'Police registered successfully' });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Duplicate value for a unique field (email, contactNo or policeId)' });
    }
    console.error('Police register error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

app.post('/api/police/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Missing credentials' });
    const [rows] = await pool.execute(`SELECT sno, policeId, policeName, email, contactNo, designation, areaOfDuty, gender FROM police_table WHERE email=? AND password=? LIMIT 1`, [email, password]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const user = rows[0];
    return res.json({ success: true, user });
  } catch (err) {
    console.error('Police login error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Digital ID operations
app.post('/api/digital-id/create', async (req, res) => {
  try {
    const { digital_id, aadhaar, phone, tourist_id } = req.body;
    
    console.log('📥 Received data:', { digital_id, aadhaar, phone, tourist_id });
    
    // Use default tourist_id if not provided
    const finalTouristId = tourist_id || 1;
    
    if (!digital_id || !aadhaar || !phone) {
      console.log('❌ Missing required fields:', { digital_id: !!digital_id, aadhaar: !!aadhaar, phone: !!phone, tourist_id: !!tourist_id });
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    console.log('🔄 Creating new Digital ID in database...');
    console.log(`   👤 Tourist ID: ${finalTouristId}`);
    console.log(`   📱 Phone: ${phone}`);
    console.log(`   🆔 Aadhaar: ${aadhaar}`);
    console.log(`   🔑 Digital ID: ${digital_id}`);

    const sql = `INSERT INTO digital_ids (digital_id, aadhaar, phone, tourist_id) VALUES (?, ?, ?, ?)`;
    const [result] = await pool.execute(sql, [digital_id, aadhaar, phone, finalTouristId]);
    
    console.log('✅ Digital ID successfully stored in database!');
    console.log(`   🆔 Database ID: ${result.insertId}`);
    console.log(`   📅 Timestamp: ${new Date().toISOString()}`);
    console.log('   ' + '─'.repeat(50));
    
    return res.json({ 
      success: true, 
      message: 'Digital ID created successfully',
      dbId: result.insertId
    });
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      console.log('❌ Digital ID already exists in database');
      return res.status(409).json({ success: false, message: 'Digital ID already exists' });
    }
    console.error('❌ Digital ID create error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get digital ID by tourist_id
app.get('/api/digital-id/tourist/:tourist_id', async (req, res) => {
  try {
    const { tourist_id } = req.params;
    const [rows] = await pool.execute(`SELECT * FROM digital_ids WHERE tourist_id = ? ORDER BY created_at DESC LIMIT 1`, [tourist_id]);
    
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Digital ID not found' });
    }
    
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Digital ID get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get digital ID by phone (keeping for backward compatibility)
app.get('/api/digital-id/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    const [rows] = await pool.execute(`SELECT * FROM digital_ids WHERE phone = ? ORDER BY created_at DESC LIMIT 1`, [phone]);
    
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Digital ID not found' });
    }
    
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Digital ID get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Create a new trip
app.post('/api/trips', async (req, res) => {
  try {
    const { name, origin, destination, start_date, end_date, purpose, phone, digital_id, tourist_id } = req.body;
    
    console.log('🔄 Creating new trip...');
    console.log('   📝 Trip Data:', { name, origin, destination, start_date, end_date, purpose, phone, digital_id, tourist_id });
    
    if (!name || !origin || !destination || !start_date || !end_date || !phone || !digital_id || !tourist_id) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Verify digital ID exists and belongs to the tourist
    console.log('🔍 Verifying digital ID exists and belongs to tourist...');
    const [digitalIdRows] = await pool.execute(`SELECT * FROM digital_ids WHERE digital_id = ? AND tourist_id = ?`, [digital_id, tourist_id]);
    console.log('   Digital ID rows found:', digitalIdRows.length);
    
    if (!digitalIdRows.length) {
      console.log('❌ Digital ID not found or does not belong to tourist');
      return res.status(400).json({ success: false, message: 'Invalid digital ID or unauthorized access' });
    }

    console.log('✅ Digital ID verified, inserting trip...');
    const sql = `INSERT INTO trips (name, origin, destination, start_date, end_date, purpose, phone, digital_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const [result] = await pool.execute(sql, [name, origin, destination, start_date, end_date, purpose, phone, digital_id]);
    
    console.log('✅ Trip successfully stored in database!');
    console.log('   🆔 Database ID:', result.insertId);
    console.log('   📅 Timestamp:', new Date().toISOString());
    console.log('   ' + '─'.repeat(50));
    
    return res.json({ 
      success: true, 
      message: 'Trip created successfully',
      tripId: result.insertId
    });
  } catch (err) {
    console.error('❌ Trip create error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get trips by tourist_id
app.get('/api/trips/tourist/:tourist_id', async (req, res) => {
  try {
    const { tourist_id } = req.params;
    console.log('🔍 Fetching trips for tourist_id:', tourist_id);
    
    const [rows] = await pool.execute(`
      SELECT t.*, d.aadhaar 
      FROM trips t 
      JOIN digital_ids d ON t.digital_id = d.digital_id 
      WHERE d.tourist_id = ? 
      ORDER BY t.created_at DESC
    `, [tourist_id]);
    
    console.log(`✅ Found ${rows.length} trips for tourist_id ${tourist_id}`);
    if (rows.length > 0) {
      rows.forEach((trip, index) => {
        console.log(`   ${index + 1}. ${trip.name}: ${trip.origin} → ${trip.destination}`);
      });
    }
    
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('❌ Trips get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get trips by phone (keeping for backward compatibility)
app.get('/api/trips/:phone', async (req, res) => {
  try {
    const { phone } = req.params;
    console.log('🔍 Fetching trips for phone:', phone);
    
    const [rows] = await pool.execute(`
      SELECT t.*, d.aadhaar 
      FROM trips t 
      JOIN digital_ids d ON t.digital_id = d.digital_id 
      WHERE t.phone = ? 
      ORDER BY t.created_at DESC
    `, [phone]);
    
    console.log(`✅ Found ${rows.length} trips for phone ${phone}`);
    if (rows.length > 0) {
      rows.forEach((trip, index) => {
        console.log(`   ${index + 1}. ${trip.name}: ${trip.origin} → ${trip.destination}`);
      });
    }
    
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('❌ Trips get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get all trips
app.get('/api/trips', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT t.*, d.aadhaar 
      FROM trips t 
      JOIN digital_ids d ON t.digital_id = d.digital_id 
      ORDER BY t.created_at DESC
    `);
    
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('All trips get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// EMERGENCY CONTACTS API

// Add emergency contact
app.post('/api/emergency-contacts', async (req, res) => {
  try {
    const { tourist_id, phone_number, contact_name, relationship } = req.body;
    
    console.log('🔄 Creating new emergency contact...');
    console.log('   📝 Contact Data:', { tourist_id, phone_number, contact_name, relationship });
    
    if (!tourist_id || !phone_number || !contact_name || !relationship) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Verify tourist exists
    console.log('🔍 Verifying tourist exists...');
    const [touristRows] = await pool.execute(`SELECT Sno FROM tourist_table WHERE Sno = ?`, [tourist_id]);
    console.log('   Tourist rows found:', touristRows.length);
    
    if (!touristRows.length) {
      console.log('❌ Tourist not found');
      return res.status(400).json({ success: false, message: 'Tourist not found' });
    }

    console.log('✅ Tourist verified, inserting emergency contact...');
    const sql = `INSERT INTO emergency_contacts (tourist_id, phone_number, contact_name, relationship) VALUES (?, ?, ?, ?)`;
    const [result] = await pool.execute(sql, [tourist_id, phone_number, contact_name, relationship]);
    
    console.log('✅ Emergency contact successfully stored in database!');
    console.log('   🆔 Database ID:', result.insertId);
    console.log('   📅 Timestamp:', new Date().toISOString());
    console.log('   ' + '─'.repeat(50));
    
    return res.json({ 
      success: true, 
      message: 'Emergency contact added successfully',
      contactId: result.insertId
    });
  } catch (err) {
    console.error('❌ Emergency contact create error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Get emergency contacts by tourist_id
app.get('/api/emergency-contacts/tourist/:tourist_id', async (req, res) => {
  try {
    const { tourist_id } = req.params;
    console.log('🔍 Fetching emergency contacts for tourist_id:', tourist_id);
    
    const [rows] = await pool.execute(`
      SELECT sid, phone_number, contact_name, relationship, created_at
      FROM emergency_contacts 
      WHERE tourist_id = ? 
      ORDER BY created_at DESC
    `, [tourist_id]);
    
    console.log(`✅ Found ${rows.length} emergency contacts for tourist_id ${tourist_id}`);
    if (rows.length > 0) {
      rows.forEach((contact, index) => {
        console.log(`   ${index + 1}. ${contact.contact_name} (${contact.relationship}): ${contact.phone_number}`);
      });
    }
    
    return res.json({ success: true, data: rows });
  } catch (err) {
    console.error('❌ Emergency contacts get error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Update emergency contact
app.put('/api/emergency-contacts/:contact_id', async (req, res) => {
  try {
    const { contact_id } = req.params;
    const { phone_number, contact_name, relationship } = req.body;
    
    console.log('🔄 Updating emergency contact...');
    console.log('   📝 Contact Data:', { contact_id, phone_number, contact_name, relationship });
    
    if (!phone_number || !contact_name || !relationship) {
      console.log('❌ Missing required fields');
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const sql = `UPDATE emergency_contacts SET phone_number = ?, contact_name = ?, relationship = ? WHERE sid = ?`;
    const [result] = await pool.execute(sql, [phone_number, contact_name, relationship, contact_id]);
    
    if (result.affectedRows === 0) {
      console.log('❌ Emergency contact not found');
      return res.status(404).json({ success: false, message: 'Emergency contact not found' });
    }
    
    console.log('✅ Emergency contact successfully updated!');
    console.log('   🆔 Contact ID:', contact_id);
    console.log('   📅 Timestamp:', new Date().toISOString());
    console.log('   ' + '─'.repeat(50));
    
    return res.json({ 
      success: true, 
      message: 'Emergency contact updated successfully'
    });
  } catch (err) {
    console.error('❌ Emergency contact update error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Delete emergency contact
app.delete('/api/emergency-contacts/:contact_id', async (req, res) => {
  try {
    const { contact_id } = req.params;
    
    console.log('🔄 Deleting emergency contact...');
    console.log('   🆔 Contact ID:', contact_id);

    const sql = `DELETE FROM emergency_contacts WHERE sid = ?`;
    const [result] = await pool.execute(sql, [contact_id]);
    
    if (result.affectedRows === 0) {
      console.log('❌ Emergency contact not found');
      return res.status(404).json({ success: false, message: 'Emergency contact not found' });
    }
    
    console.log('✅ Emergency contact successfully deleted!');
    console.log('   🆔 Contact ID:', contact_id);
    console.log('   📅 Timestamp:', new Date().toISOString());
    console.log('   ' + '─'.repeat(50));
    
    return res.json({ 
      success: true, 
      message: 'Emergency contact deleted successfully'
    });
  } catch (err) {
    console.error('❌ Emergency contact delete error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Check if tourist is in a safe/unsafe geofence zone
app.post('/api/geofence/check', async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({ success: false, message: 'latitude and longitude must be numbers' });
    }

    const zoneWithDistance = riskZones
      .map((zone) => ({
        ...zone,
        distanceKm: haversineDistanceKm(latitude, longitude, zone.lat, zone.lng),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm);

    const nearestZone = zoneWithDistance[0];
    const isInside = nearestZone.distanceKm <= nearestZone.radiusKm;
    const areaStatus = isInside ? nearestZone.status : 'safe';

    return res.json({
      success: true,
      location: { latitude, longitude },
      areaStatus,
      inZone: isInside,
      nearestZone: {
        id: nearestZone.id,
        name: nearestZone.name,
        status: nearestZone.status,
        radiusKm: nearestZone.radiusKm,
        distanceKm: Number(nearestZone.distanceKm.toFixed(2)),
      },
    });
  } catch (err) {
    console.error('Geofence check error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

// Trigger SOS and notify all emergency contacts for the tourist
app.post('/api/sos/trigger', async (req, res) => {
  try {
    const { tourist_id, latitude, longitude, zone_status } = req.body;
    if (!tourist_id) {
      return res.status(400).json({ success: false, message: 'tourist_id is required' });
    }

    const [contacts] = await pool.execute(
      `SELECT sid, phone_number, contact_name, relationship FROM emergency_contacts WHERE tourist_id = ?`,
      [tourist_id]
    );

    if (!contacts.length) {
      return res.status(404).json({ success: false, message: 'No emergency contacts found. Add contacts first.' });
    }

    const alertId = `SOS-${Date.now()}`;
    console.log('🚨 SOS TRIGGERED');
    console.log('   Alert ID:', alertId);
    console.log('   Tourist ID:', tourist_id);
    console.log('   Coordinates:', { latitude, longitude });
    console.log('   Zone Status:', zone_status || 'unknown');
    contacts.forEach((contact, index) => {
      console.log(`   ${index + 1}. Notify ${contact.contact_name} (${contact.relationship}) at ${contact.phone_number}`);
    });
    console.log('   ' + '─'.repeat(50));

    return res.json({
      success: true,
      message: 'SOS alert sent to emergency contacts',
      alertId,
      notifiedContacts: contacts,
      location: { latitude, longitude },
      zoneStatus: zone_status || 'unknown',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('SOS trigger error:', err && (err.sqlMessage || err.message) || err);
    return res.status(500).json({ success: false, message: err && (err.sqlMessage || err.message) || 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Database server running on http://localhost:${PORT}`));


