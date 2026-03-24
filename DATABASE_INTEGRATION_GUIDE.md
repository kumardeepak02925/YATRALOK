# Database Integration Guide

## Overview
I've successfully integrated MySQL database into your tourist safety application to store digital IDs and trips with proper relationships. The system now uses a database instead of localStorage for persistent data storage.

## Database Schema

### digital_ids Table
```sql
CREATE TABLE digital_ids (
  id INT AUTO_INCREMENT PRIMARY KEY,
  digital_id VARCHAR(255) UNIQUE NOT NULL,
  aadhaar VARCHAR(20) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### trips Table
```sql
CREATE TABLE trips (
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
);
```

## Setup Instructions

### 1. Database Setup
1. **Create the database and tables** by running the SQL script:
   ```bash
   mysql -u root -p < backend/database_setup.sql
   ```

2. **Set up environment variables** in `backend/.env`:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=yatralok

   # Twilio Configuration (for SMS OTP)
   TWILIO_ACCOUNT_SID=your_twilio_account_sid
   TWILIO_AUTH_TOKEN=your_twilio_auth_token
   TWILIO_PHONE_NUMBER=your_twilio_phone_number

   # Blockchain Configuration (for Digital ID minting)
   RPC_URL=http://127.0.0.1:8545
   PRIVATE_KEY=your_private_key_here
   CONTRACT_ADDRESS=your_contract_address_here
   ```

### 2. Backend Changes Made

#### New Files Created:
- `backend/server/services/databaseService.js` - MySQL database service with connection pooling

#### Updated Files:
- `backend/server/index.js` - Added database integration and new API endpoints

#### New API Endpoints:
- `GET /api/digital-id/:phone` - Get digital ID by phone number
- `POST /api/trips` - Create a new trip
- `GET /api/trips/:phone` - Get trips by phone number
- `GET /api/trips` - Get all trips

### 3. Frontend Changes Made

#### Updated Files:
- `src/components/TouristDashboard/TripsSection.jsx` - Now uses database APIs
- `src/components/TouristDashboard/TouristDashBoard.jsx` - Loads trips from database

#### Key Features:
- **Database Integration**: All trips and digital IDs are now stored in MySQL
- **Foreign Key Relationships**: Trips are properly linked to digital IDs
- **Real-time Updates**: Trips are loaded from database on page refresh
- **Data Persistence**: Data persists across browser sessions

## How It Works Now

### Digital ID Creation Flow:
1. User enters Aadhaar and phone number
2. OTP is sent via Twilio
3. User verifies OTP
4. Digital ID is minted on blockchain
5. **Digital ID is stored in MySQL database** with user details
6. User is redirected to dashboard

### Trip Creation Flow:
1. User clicks "Add New Trip"
2. System checks for existing digital ID in database
3. User fills trip details
4. **Trip is stored in MySQL database** with foreign key to digital ID
5. Trips are loaded from database and displayed

### Data Relationships:
- Each trip has a `digital_id` that references the `digital_ids` table
- Foreign key constraint ensures data integrity
- Phone number is used to link trips to users

## Testing the Integration

### 1. Start All Services:
```bash
# Terminal 1 - Frontend
npm run dev

# Terminal 2 - Backend
cd backend
node server/index.js

# Terminal 3 - MySQL
# Make sure MySQL is running on port 3306
```

### 2. Test the Flow:
1. **Create Digital ID**: Go to `/digital-id` and create a digital ID
2. **Check Database**: Verify the digital ID is stored in `digital_ids` table
3. **Create Trip**: Go to trips section and create a trip
4. **Check Database**: Verify the trip is stored in `trips` table with proper foreign key
5. **Refresh Page**: Verify trips are loaded from database

### 3. Database Verification:
```sql
-- Check digital IDs
SELECT * FROM digital_ids;

-- Check trips with digital ID details
SELECT t.*, d.aadhaar 
FROM trips t 
JOIN digital_ids d ON t.digital_id = d.digital_id;
```

## Benefits of Database Integration

1. **Data Persistence**: Data survives browser refreshes and server restarts
2. **Data Integrity**: Foreign key constraints ensure valid relationships
3. **Scalability**: Can handle multiple users and large amounts of data
4. **Backup & Recovery**: Database can be backed up and restored
5. **Analytics**: Can run queries to analyze trip patterns and user behavior
6. **Multi-device Access**: Users can access their data from any device

## Troubleshooting

### Common Issues:
1. **Database Connection Error**: Check MySQL is running and credentials are correct
2. **Foreign Key Constraint Error**: Ensure digital ID exists before creating trip
3. **API Errors**: Check backend server is running on port 8000
4. **Data Not Loading**: Check browser console for API errors

### Debug Steps:
1. Check backend console for database connection status
2. Verify environment variables are set correctly
3. Test API endpoints directly using Postman or curl
4. Check MySQL logs for any errors

## Next Steps

The database integration is now complete! Your application will:
- Store all digital IDs and trips in MySQL
- Maintain proper relationships between data
- Persist data across sessions
- Scale to handle multiple users

The digital ID will now properly show in the trip section because it's being loaded from the database with the correct relationships.
