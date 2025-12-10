-- Fix customer creation issue by ensuring password column exists
USE beauty_db;

-- Check if password column exists, if not add it
ALTER TABLE customers 
ADD COLUMN IF NOT EXISTS password VARCHAR(255) DEFAULT NULL;

-- Make phone NOT NULL if not already
ALTER TABLE customers 
MODIFY COLUMN phone VARCHAR(20) NOT NULL;

-- Set default password for existing customers without one
UPDATE customers 
SET password = '123456' 
WHERE password IS NULL OR password = '';

-- Make password NOT NULL
ALTER TABLE customers 
MODIFY COLUMN password VARCHAR(255) NOT NULL;

-- Show updated structure
DESCRIBE customers;

SELECT 'Customers table updated successfully!' as status;
