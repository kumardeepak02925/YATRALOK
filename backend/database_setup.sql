-- Use existing yatralok database
USE yatralok;

-- Create digital_ids table
CREATE TABLE IF NOT EXISTS digital_ids (
  id INT AUTO_INCREMENT PRIMARY KEY,
  digital_id VARCHAR(255) UNIQUE NOT NULL,
  aadhaar VARCHAR(20) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create trips table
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
);

-- Insert sample data (optional)
-- INSERT INTO digital_ids (digital_id, aadhaar, phone) VALUES 
-- ('0x1234567890abcdef', '123456789012', '9876543210');

-- INSERT INTO trips (name, origin, destination, start_date, end_date, purpose, phone, digital_id) VALUES 
-- ('Sample Trip', 'Delhi', 'Mumbai', '2024-01-15', '2024-01-20', 'Business', '9876543210', '0x1234567890abcdef');
