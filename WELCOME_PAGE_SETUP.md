# Welcome Page - Complete Setup Guide

## 🎯 Step 1: Fix Database (DO THIS FIRST!)

Your error shows: `Unknown column 'name'`

**In MySQL Workbench, run THIS:**

```sql
USE beauty_db;

-- Create proper table structure
CREATE TABLE IF NOT EXISTS customers (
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

**If table already exists with data, run this instead:**
```sql
USE beauty_db;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS name VARCHAR(255);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS password VARCHAR(255) DEFAULT '123456';
```

## 🎯 Step 2: Import CSV Data (Optional)

If you want the 50 customers from CSV:
```sql
-- You'll need to import customers.csv through MySQL Workbench's import wizard
-- Make sure columns match: customer_id, name, email, phone, password, city, state, pincode
```

## 🎯 Step 3: Restart Server

```bash
npm start
```

## 🎯 Step 4: Test Welcome Page

1. Open: `http://localhost:3000/welcome.html`
2. Click "Get Started"
3. Try signing up with:
   - Name: Test User
   - Phone: 1234567890
   - Password: test123

Should work perfectly! ✅

---

## ✨ Welcome Page Features:
- Animated gradient background (pink/purple)
- Floating particles animation
- Professional Bangalore tagline
- Login/signup modal
- Phone + password authentication
- Auto-redirects if already logged in
- Guest browsing option

Everything is ready - just fix the database first!
