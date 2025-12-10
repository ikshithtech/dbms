-- Update schema to add password field and phone validation
USE mybeauty_db;

-- Add password column to customers table
ALTER TABLE customers 
ADD COLUMN password VARCHAR(255) DEFAULT NULL AFTER email;

-- Make phone number required and add length constraint
ALTER TABLE customers 
MODIFY COLUMN phone VARCHAR(20) NOT NULL;

-- Add check constraint for phone number length (at least 10 digits)
-- Note: MySQL 8.0+ supports CHECK constraints
ALTER TABLE customers
ADD CONSTRAINT chk_phone_length 
CHECK (LENGTH(phone) >= 10);

-- Update existing customers with default password (for demonstration)
-- In production, you would ask users to reset their passwords
UPDATE customers 
SET password = '123456' 
WHERE password IS NULL;

-- Make password NOT NULL after setting defaults
ALTER TABLE customers 
MODIFY COLUMN password VARCHAR(255) NOT NULL;

-- Show updated structure
DESCRIBE customers;

-- Verify changes
SELECT customer_id, name, phone, email, 
       CONCAT('Password length: ', LENGTH(password)) as pwd_info 
FROM customers 
LIMIT 5;
