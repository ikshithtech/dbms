-- COMPLETE FIX for all tables
-- Run this in MySQL Workbench

USE beauty_db;

-- Drop and recreate orders table with exact columns needed
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;

-- Create orders table
CREATE TABLE orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'cod',
    delivery_speed VARCHAR(20) DEFAULT 'standard',
    status VARCHAR(50) DEFAULT 'pending'
);

-- Create order_items table
CREATE TABLE order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT,
    product_name VARCHAR(255),
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2),
    total_line_price DECIMAL(10,2)
);

-- Add address columns to customers if not exist
ALTER TABLE customers ADD COLUMN address TEXT;
ALTER TABLE customers ADD COLUMN floor_number VARCHAR(20);

-- Update existing customers with random floor numbers
SET SQL_SAFE_UPDATES = 0;
UPDATE customers SET floor_number = FLOOR(1 + RAND() * 10) WHERE floor_number IS NULL;
UPDATE customers SET address = 'Bangalore, Karnataka' WHERE address IS NULL;
SET SQL_SAFE_UPDATES = 1;

-- Verify
SELECT 'SUCCESS! All tables ready!' as status;
SHOW TABLES;
