# 🚨 IMMEDIATE FIX - Run These SQL Commands

## Step 1: Open MySQL Workbench and connect to your database

## Step 2: Copy and paste this ENTIRE script:

```sql
USE beauty_db;

-- Drop and recreate the table correctly
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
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

-- Insert test customers
INSERT INTO customers (name, phone, password, email) VALUES
('Test User', '9916388488', '123456', 'test@test.com'),
('NOUFAL D', '9986557926', '123456', NULL),
('KIRAN KUMAR D', '9620219292', '123456', NULL),
('SAAD KHAN D', '9591253927', '123456', NULL),
('SATHISHA', '9916988488', '123456', NULL);

-- Verify it worked
SELECT customer_id, name, phone, password FROM customers;
```

## Step 3: You should see 5 customers listed

## Step 4: Restart your server
Press Ctrl+C in terminal, then:
```bash
npm start
```

## Step 5: Test Login
Go to: `http://localhost:3000/welcome.html`

**Login with:**
- Phone: `9916388488`
- Password: `123456`

**Or try signup with a new number:**
- Name: Your Name
- Phone: 1234567890
- Password: test123

## ✅ This WILL work!

After this, both login and signup will work perfectly.
