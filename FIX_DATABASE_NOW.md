# 🔧 CRITICAL FIX NEEDED

## Database Error Found:
```
Error: Unknown column 'name' in 'field list'
```

## Problem:
Your `customers` table doesn't have a `name` column. It probably has `Customer Name` or similar from the CSV import.

## Solution - Run in MySQL Workbench:

### Option 1: Check what columns exist
```sql
USE beauty_db;
DESCRIBE customers;
```

### Option 2: Fix the table structure
```sql
USE beauty_db;

-- If 'Customer Name' column exists, rename it
ALTER TABLE customers CHANGE `Customer Name` name VARCHAR(255);

-- Or if you need to add the columns:
ALTER TABLE customers ADD COLUMN name VARCHAR(255);
ALTER TABLE customers ADD COLUMN email VARCHAR(255);
ALTER TABLE customers ADD COLUMN password VARCHAR(255) DEFAULT '123456';
ALTER TABLE customers ADD COLUMN city VARCHAR(100);
ALTER TABLE customers ADD COLUMN state VARCHAR(100);
ALTER TABLE customers ADD COLUMN pincode VARCHAR(10);
ALTER TABLE customers ADD COLUMN registration_date DATETIME DEFAULT CURRENT_TIMESTAMP;

-- Make sure phone is there
ALTER TABLE customers MODIFY COLUMN phone VARCHAR(20) NOT NULL;
```

### Option 3: Start fresh (if safe to drop)
```sql
USE beauty_db;
DROP TABLE IF EXISTS customers;

CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20) NOT NULL,
    password VARCHAR(255) NOT NULL DEFAULT '123456',
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_phone (phone)
);
```

## After fixing, restart:
```bash
npm start
```

Then test: `http://localhost:3000/welcome.html`
