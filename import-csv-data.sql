-- Import CSV Data into MySQL Tables
-- Make sure to run database-schema.sql first!

USE mybeauty_db;

-- Disable foreign key checks temporarily for import
SET FOREIGN_KEY_CHECKS = 0;

-- Import Products
LOAD DATA LOCAL INFILE 'c:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/products.csv'
INTO TABLE products
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 ROWS
(product_id, brand, category, product_name, price, rating, number_of_reviews);

-- Import Customers
LOAD DATA LOCAL INFILE 'c:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/customers.csv'
INTO TABLE customers
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 ROWS
(customer_id, name, email, phone, city, state, pincode, registration_date);

-- Import Orders
LOAD DATA LOCAL INFILE 'c:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/orders.csv'
INTO TABLE orders
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 ROWS
(order_id, customer_id, order_date, total_amount, @payment_method, @delivery_speed, status)
SET 
    payment_method = COALESCE(NULLIF(@payment_method, ''), 'cod'),
    delivery_speed = COALESCE(NULLIF(@delivery_speed, ''), 'standard');

-- Import Order Items
LOAD DATA LOCAL INFILE 'c:/Users/Ikshith Taalesra/OneDrive/Desktop/DBMS/order_items.csv'
INTO TABLE order_items
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\r\n'
IGNORE 1 ROWS
(order_item_id, order_id, product_id, product_name, quantity, unit_price, total_line_price);

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Verify data import
SELECT 'Products count:' as info, COUNT(*) as count FROM products
UNION ALL
SELECT 'Customers count:', COUNT(*) FROM customers
UNION ALL
SELECT 'Orders count:', COUNT(*) FROM orders
UNION ALL
SELECT 'Order items count:', COUNT(*) FROM order_items;
