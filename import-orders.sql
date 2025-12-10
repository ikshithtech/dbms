-- Import Historical Orders from orders.csv into MySQL
-- Run this in MySQL Workbench to load order history for existing customers

USE beauty_db;

-- First, ensure orders table has correct structure
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;

CREATE TABLE orders (
    order_id INT PRIMARY KEY,
    customer_id INT NOT NULL,
    order_date DATETIME,
    status VARCHAR(50),
    total_amount DECIMAL(10,2),
    payment_method VARCHAR(50),
    delivery_speed VARCHAR(20)
);

CREATE TABLE order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT,
    product_id INT,
    product_name VARCHAR(255),
    quantity INT DEFAULT 1,
    unit_price DECIMAL(10,2),
    total_line_price DECIMAL(10,2)
);

-- Now load the CSV data
-- IMPORTANT: Update the file path below to match your actual file location!
LOAD DATA LOCAL INFILE 'C:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/orders.csv'
INTO TABLE orders
FIELDS TERMINATED BY ','
ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 ROWS
(order_id, customer_id, order_date, status, total_amount, payment_method, delivery_speed);

-- Verify import
SELECT COUNT(*) as total_orders FROM orders;
SELECT * FROM orders LIMIT 10;

-- Show orders per customer
SELECT customer_id, COUNT(*) as order_count, SUM(total_amount) as total_spent
FROM orders
GROUP BY customer_id
ORDER BY order_count DESC
LIMIT 20;
