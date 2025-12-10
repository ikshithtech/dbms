-- Quick Test Customer for Login
USE beauty_db;

-- Insert a test customer you can login with immediately
INSERT INTO customers (name, phone, password, email, city, state, pincode, registration_date) 
VALUES ('Test User', '9916388488', '123456', 'test@test.com', 'Bangalore', 'Karnataka', '560076', NOW())
ON DUPLICATE KEY UPDATE password = '123456';

-- Insert a few more from your CSV
INSERT INTO customers (name, phone, password, email) VALUES 
('NOUFAL D', '9986557926', '123456', NULL),
('KIRAN KUMAR D', '9620219292', '123456', NULL),
('SAAD KHAN D', '9591253927', '123456', NULL),
('SATHISHA', '9916988488', '123456', NULL)
ON DUPLICATE KEY UPDATE password = '123456';

-- Check what's in the table
SELECT customer_id, name, phone, password FROM customers LIMIT 10;
