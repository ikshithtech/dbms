-- Create proper customers table structure for myBeauty
USE beauty_db;

-- Drop existing table if any issues
-- DROP TABLE IF EXISTS customers;

-- Create customers table with correct structure
CREATE TABLE IF NOT EXISTS customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_phone (phone)
);

-- If table exists but has wrong columns, you may need to:
-- ALTER TABLE customers ADD COLUMN name VARCHAR(255);
-- Update from existing customer_name column if it exists

SELECT 'Customers table ready!' as status;
DESCRIBE customers;
