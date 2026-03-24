# Digital ID Database Verification Guide

## Overview
This guide shows you how to verify that digital IDs are being properly stored in your MySQL database `yatralok` with the correct table structure.

## Database Table Structure
```sql
CREATE TABLE digital_ids (
  id INT AUTO_INCREMENT PRIMARY KEY,
  digital_id VARCHAR(255) UNIQUE NOT NULL,
  aadhaar VARCHAR(20) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Verification Methods

### Method 1: Check Current Digital IDs
Run this command to see all digital IDs currently in the database:

```bash
node verify_digital_ids.js
```

**Expected Output:**
```
🔗 Connected to yatralok database
📊 Checking digital_ids table...

✅ Found 2 digital ID(s) in the database:

📋 Digital ID #1:
   🆔 ID: 1
   🔑 Digital ID: 0x1234567890abcdef...
   🆔 Aadhaar: 123456789012
   📱 Phone: 9876543210
   📅 Created: 2024-01-15 10:30:45
   ──────────────────────────────────────────────────

📋 Digital ID #2:
   🆔 ID: 2
   🔑 Digital ID: 0xabcdef1234567890...
   🆔 Aadhaar: 987654321098
   📱 Phone: 8765432109
   📅 Created: 2024-01-15 11:15:22
   ──────────────────────────────────────────────────
```

### Method 2: Real-time Monitoring
Run this command to monitor new digital IDs as they are created:

```bash
node monitor_digital_ids.js
```

**Expected Output:**
```
🔍 Starting real-time monitoring of digital_ids table...
📊 Press Ctrl+C to stop monitoring

📊 Current digital IDs in database: 2

🎉 NEW DIGITAL ID CREATED! (Total: 3)

📋 New Digital ID #1:
   🆔 ID: 3
   🔑 Digital ID: 0xnewlycreated123...
   🆔 Aadhaar: 112233445566
   📱 Phone: 9988776655
   📅 Created: 2024-01-15 12:45:30
   ──────────────────────────────────────────────────
```

### Method 3: Server Logs
When you create a digital ID through the app, you'll see these logs in your database server console:

```
🔄 Creating new Digital ID in database...
   📱 Phone: 9876543210
   🆔 Aadhaar: 123456789012
   🔑 Digital ID: 0x1234567890abcdef...

✅ Digital ID successfully stored in database!
   🆔 Database ID: 1
   📅 Timestamp: 2024-01-15T10:30:45.123Z
   ──────────────────────────────────────────────────
```

### Method 4: Direct MySQL Query
You can also check directly in MySQL:

```sql
-- Connect to MySQL
mysql -u root -p yatralok

-- View all digital IDs
SELECT * FROM digital_ids ORDER BY created_at DESC;

-- Count total digital IDs
SELECT COUNT(*) as total_digital_ids FROM digital_ids;

-- View table structure
DESCRIBE digital_ids;
```

## Testing the Complete Flow

### Step 1: Start Monitoring
```bash
node monitor_digital_ids.js
```

### Step 2: Create Digital ID
1. Go to your app: http://localhost:5174
2. Navigate to trips section
3. Click "Add New Trip"
4. Click "Create Digital ID"
5. Complete KYC process:
   - Enter Aadhaar number
   - Enter mobile number
   - Verify OTP
6. See success message with digital ID

### Step 3: Verify in Database
You should see the new digital ID appear in your monitoring console and in the database.

## Expected Database Entries

When a digital ID is created, you should see:

| Field | Example Value | Description |
|-------|---------------|-------------|
| `id` | 1, 2, 3... | Auto-incrementing primary key |
| `digital_id` | 0x1234567890abcdef... | Blockchain-generated digital ID |
| `aadhaar` | 123456789012 | 12-digit Aadhaar number |
| `phone` | 9876543210 | 10-digit mobile number |
| `created_at` | 2024-01-15 10:30:45 | Timestamp of creation |

## Troubleshooting

### If No Digital IDs Appear:
1. Check if MySQL is running
2. Verify database connection credentials
3. Check if the `digital_ids` table exists
4. Look for errors in server console

### If Duplicate Error:
- The digital ID already exists in the database
- This is expected behavior due to the UNIQUE constraint

### If Connection Error:
- Update the password in the verification scripts
- Check if MySQL is running on port 3306
- Verify the `yatralok` database exists

## Success Indicators

✅ **Digital ID Creation Success:**
- Server logs show "Digital ID successfully stored in database!"
- Database contains new record with correct structure
- Monitoring script shows new entry
- App shows success message

✅ **Database Structure Correct:**
- Table has all required columns
- UNIQUE constraint on digital_id works
- AUTO_INCREMENT on id works
- TIMESTAMP on created_at works

This verification ensures your digital ID system is working correctly with proper database storage! 🎉


