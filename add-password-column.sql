-- EXACT FIX for your database
USE beauty_db;

-- Add password column to existing customers table
ALTER TABLE customers ADD COLUMN password VARCHAR(255) DEFAULT '123456';

-- Update all existing customers to have password 123456
UPDATE customers SET password = '123456' WHERE password IS NULL;

-- Verify
SELECT `#`, `Customer Name`, Phone, password FROM customers LIMIT 5;
