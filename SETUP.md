# 🚀 Complete Setup Guide - myBeauty MySQL Backend

This guide will walk you through setting up the MySQL database and connecting it to your frontend.

## Step 1: Install MySQL (if not already installed)

### Windows:
1. Download MySQL from: https://dev.mysql.com/downloads/installer/
2. Run the installer and choose "Developer Default"
3. Set a root password (remember this!)
4. Complete the installation

### Verify MySQL is running:
```bash
mysql --version
```

## Step 2: Create the Database

### Option A: Using MySQL Command Line (Recommended)

```bash
# Open Command Prompt or PowerShell
# Login to MySQL
mysql -u root -p
# Enter your password when prompted

# Then run these commands:
```

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS mybeauty_db;

-- Verify it was created
SHOW DATABASES;

-- Exit MySQL
exit;
```

### Option B: Import the entire schema file

```bash
mysql -u root -p < database-schema.sql
```

## Step 3: Update Database Credentials

You need to update your MySQL password in THREE files:

### 1. server.js (Line 16-21)
```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'YOUR_PASSWORD_HERE', // ⬅️ Update this!
  database: 'mybeauty_db',
  // ...
});
```

### 2. testConnection.js (Line 5-9)
```javascript
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'YOUR_PASSWORD_HERE', // ⬅️ Update this!
  database: 'mybeauty_db'
});
```

### 3. import-data.js (Line 7-12)
```javascript
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'YOUR_PASSWORD_HERE', // ⬅️ Update this!
  database: 'mybeauty_db',
  multipleStatements: true
};
```

## Step 4: Test Database Connection

```bash
npm test
```

**Expected Output:**
```
✅ Successfully connected to MySQL database!
📋 Tables in database:
   - customers
   - products
   - orders
   - order_items
```

If you see an error, go back to Step 3 and verify your password.

## Step 5: Import CSV Data into MySQL

```bash
npm run import
```

This will take a few minutes. You should see:

```
🔌 Connecting to MySQL database...
✅ Connected to MySQL database

📦 Importing products...
   - Imported 1000 products...
   - Imported 2000 products...
   ...
✅ Imported 20000 products

👥 Importing customers...
✅ Imported 100 customers

📋 Importing orders...
✅ Imported 200 orders

🛒 Importing order items...
   - Imported 100 order items...
   - Imported 200 order items...
   ...
✅ Imported 947 order items

📊 Verifying data import...
   - Products: 20000
   - Customers: 100
   - Orders: 200
   - Order Items: 947

🎉 Data import completed successfully!
```

## Step 6: Start the Server

```bash
npm start
```

**Expected Output:**
```
✅ Connected to MySQL database successfully
🚀 Server is running on http://localhost:3000
📱 Frontend: http://localhost:3000
🔌 API: http://localhost:3000/api
```

## Step 7: Test the Application

Open your browser and visit:

1. **Homepage**: http://localhost:3000
2. **Shop Page**: http://localhost:3000/shop.html
3. **API Test**: http://localhost:3000/api/products

## 🧪 Testing the API

### Test in Browser
Open: http://localhost:3000/api/products

You should see JSON data with all products.

### Test with PowerShell (Windows)
```powershell
# Get all products
Invoke-RestMethod -Uri "http://localhost:3000/api/products" | ConvertTo-Json

# Search products
Invoke-RestMethod -Uri "http://localhost:3000/api/products/search/mascara" | ConvertTo-Json

# Get product by ID
Invoke-RestMethod -Uri "http://localhost:3000/api/products/2179869" | ConvertTo-Json
```

### Test with curl (if installed)
```bash
# Get all products
curl http://localhost:3000/api/products

# Search products
curl http://localhost:3000/api/products/search/mascara

# Get product by ID
curl http://localhost:3000/api/products/2179869
```

## 🔍 Verify Data in MySQL

You can check the data directly in MySQL:

```bash
mysql -u root -p
```

```sql
USE mybeauty_db;

-- Check product count
SELECT COUNT(*) FROM products;

-- View sample products
SELECT * FROM products LIMIT 10;

-- Check customers
SELECT COUNT(*) FROM customers;

-- Check orders
SELECT COUNT(*) FROM orders;

-- View a complete order with items
SELECT 
    o.order_id,
    o.order_date,
    o.total_amount,
    c.name as customer_name,
    oi.product_name,
    oi.quantity,
    oi.unit_price
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
WHERE o.order_id = 1001;
```

## 🎨 Frontend Integration

The frontend (`shop.html`) currently loads data from `products.json`. To connect it to MySQL:

### Current Code (in shop.html):
```javascript
function loadProducts() {
  fetch('products.json')  // ⬅️ Loading from JSON file
    .then(res => res.json())
    .then(data => {
      // ...
    });
}
```

### Updated Code (connect to MySQL):
```javascript
function loadProducts() {
  fetch('http://localhost:3000/api/products')  // ⬅️ Now loading from MySQL!
    .then(res => res.json())
    .then(data => {
      // ...
    });
}
```

This change will make your frontend fetch products directly from the MySQL database via the Express.js API!

## 🚨 Troubleshooting

### Problem: "Cannot connect to database"
**Solution:**
- Make sure MySQL service is running
- Check Windows Services → MySQL80 (or similar)
- Verify password in all 3 files

### Problem: "Database doesn't exist"
**Solution:**
```bash
mysql -u root -p -e "CREATE DATABASE mybeauty_db;"
mysql -u root -p mybeauty_db < database-schema.sql
```

### Problem: "Access denied for user 'root'"
**Solution:**
- Double-check your MySQL root password
- Try resetting MySQL root password
- Make sure you're using the correct username

### Problem: "Import data fails"
**Solution:**
- Make sure the database schema is created first
- Check that CSV files exist in the directory
- Verify file encodings (should be UTF-8)

### Problem: "Port 3000 already in use"
**Solution:**
Edit `server.js` line 7:
```javascript
const PORT = 3001; // Change to any available port
```

## 📊 Database Statistics

After successful import, you should have:

| Table | Rows |
|-------|------|
| products | ~20,000 |
| customers | ~100 |
| orders | ~200 |
| order_items | ~947 |

## ✅ Verification Checklist

- [ ] MySQL is installed and running
- [ ] Database `mybeauty_db` is created
- [ ] All tables are created (customers, products, orders, order_items)
- [ ] CSV data is imported successfully
- [ ] `npm test` shows successful connection
- [ ] Server starts without errors
- [ ] Can access http://localhost:3000/api/products
- [ ] Browser shows product data as JSON
- [ ] Frontend can fetch and display products

## 🎯 Next Steps

Once everything is working:

1. **Test the Shop Page**: Visit http://localhost:3000/shop.html
2. **Try Filtering**: Use category, brand, and price filters
3. **Test Search**: Search for products like "mascara" or "lipstick"
4. **Add to Cart**: Add products and view the cart
5. **Test Signup**: Create a new customer account
6. **Place Order**: Complete a test order

## 📝 Important Files Summary

| File | Purpose |
|------|---------|
| `database-schema.sql` | Creates database tables |
| `import-data.js` | Imports CSV data to MySQL |
| `testConnection.js` | Tests database connection |
| `server.js` | Express.js API server |
| `README.md` | Project documentation |
| `SETUP.md` | This setup guide |

## 🎉 Success!

If you've completed all steps, you now have:
- ✅ MySQL database set up and running
- ✅ Product catalog with 20,000+ items
- ✅ Customer and order management system
- ✅ RESTful API for CRUD operations
- ✅ Frontend connected to MySQL backend

**You're ready to build amazing features! 🚀**

---

Need help? Check the troubleshooting section or review the README.md for more details.
