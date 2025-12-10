# myBeauty - E-Commerce Platform with MySQL Backend

A modern beauty e-commerce platform with a MySQL database backend and Express.js API.

## 🌟 Features

- **Product Catalog**: Browse thousands of beauty products
- **Shopping Cart**: Add products to cart with quantity controls
- **User Authentication**: Sign up and login functionality
- **Order Management**: Place orders with payment and delivery options
- **Search & Filter**: Advanced product search and filtering
- **MySQL Database**: Full-featured relational database backend

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MySQL** (v8.0 or higher) - [Download](https://dev.mysql.com/downloads/)
- **npm** (comes with Node.js)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up MySQL Database

**Option A: Using MySQL Command Line**

```bash
# Login to MySQL
mysql -u root -p

# Create database and import schema
source database-schema.sql
```

**Option B: Using MySQL Workbench**

1. Open MySQL Workbench
2. Connect to your local MySQL server
3. File → Open SQL Script → Select `database-schema.sql`
4. Execute the script

### 3. Configure Database Connection

Edit `server.js` and update the MySQL configuration (line 16-21):

```javascript
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'YOUR_MYSQL_PASSWORD', // Update this!
  database: 'mybeauty_db',
  // ...
});
```

Also update `testConnection.js` and `import-data.js` with the same password.

### 4. Test Database Connection

```bash
npm test
```

If successful, you should see:
```
✅ Successfully connected to MySQL database!
📋 Tables in database:
   - customers
   - products
   - orders
   - order_items
```

### 5. Import CSV Data

```bash
npm run import
```

This will import all data from CSV files into MySQL:
- ~20,000 products
- ~100 customers
- ~200 orders
- ~900 order items

### 6. Start the Server

```bash
npm start
```

The server will start at `http://localhost:3000`

### 7. Open the Application

Open your browser and visit:
- **Homepage**: http://localhost:3000
- **Shop Page**: http://localhost:3000/shop.html
- **API Docs**: http://localhost:3000/api/products

## 📁 Project Structure

```
DBMS/
├── index.html              # Homepage
├── shop.html               # Products catalog page
├── server.js               # Express.js API server
├── database-schema.sql     # MySQL database schema
├── import-data.js          # Script to import CSV data
├── testConnection.js       # Database connection test
├── package.json            # Node.js dependencies
├── products.csv            # Product data
├── customers.csv           # Customer data
├── orders.csv              # Order data
└── order_items.csv         # Order items data
```

## 🔌 API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/category/:category` - Get products by category
- `GET /api/products/search/:query` - Search products

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer (signup)
- `POST /api/customers/login` - Customer login

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/customer/:customerId` - Get customer orders
- `GET /api/orders/:orderId/details` - Get order with items
- `POST /api/orders` - Create new order

### Order Items
- `GET /api/order-items/:orderId` - Get items for an order

## 📊 Database Schema

### Tables

1. **customers**
   - customer_id (Primary Key)
   - name, email, phone
   - city, state, pincode
   - registration_date

2. **products**
   - product_id (Primary Key)
   - brand, category, product_name
   - price, rating, number_of_reviews

3. **orders**
   - order_id (Primary Key)
   - customer_id (Foreign Key)
   - order_date, total_amount
   - payment_method, delivery_speed, status

4. **order_items**
   - order_item_id (Primary Key)
   - order_id (Foreign Key)
   - product_id (Foreign Key)
   - product_name, quantity, unit_price, total_line_price

## 🛠️ Available Scripts

```bash
# Start the server
npm start

# Test database connection
npm test

# Import CSV data to MySQL
npm run import

# Development mode (same as start)
npm dev
```

## 🔧 Troubleshooting

### Issue: Cannot connect to MySQL

**Solution:**
1. Make sure MySQL server is running
2. Check username and password in `server.js`
3. Ensure database `mybeauty_db` exists
4. Run: `mysql -u root -p < database-schema.sql`

### Issue: Import data fails

**Solution:**
1. Make sure database schema is created first
2. Check that CSV files are in the correct directory
3. Verify file paths in `import-data.js`

### Issue: Port 3000 already in use

**Solution:**
Change the PORT variable in `server.js` (line 7):
```javascript
const PORT = 3001; // or any other available port
```

## 🎨 Frontend Features

- **Responsive Design**: Works on desktop and mobile
- **Real-time Cart**: Add/remove products with instant updates
- **Product Filters**: Filter by category, brand, and price
- **Search**: Find products by name or brand
- **Sorting**: Sort by price, rating, or reviews
- **User Profile**: Login/signup with session management

## 🔐 Security Notes

⚠️ **For Development Only**: This is a demonstration project. For production:

1. Add password hashing (bcrypt)
2. Implement JWT authentication
3. Add input validation and sanitization
4. Use environment variables for sensitive data
5. Enable HTTPS
6. Add rate limiting

## 📝 Sample API Requests

### Get all products
```bash
curl http://localhost:3000/api/products
```

### Search products
```bash
curl http://localhost:3000/api/products/search/mascara
```

### Create a new customer
```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "9876543210",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400001"
  }'
```

### Place an order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer_id": 1,
    "payment_method": "card",
    "delivery_speed": "instant",
    "items": [
      {
        "product_id": 2179869,
        "product_name": "Lock-It Powder Foundation",
        "quantity": 2,
        "unit_price": 37.00
      }
    ]
  }'
```

## 📦 Technologies Used

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL 8.0
- **ORM**: mysql2 (with promise support)

## 📄 License

This project is for educational purposes.

## 👥 Contributing

This is a student project. Feel free to use it as a reference for your own learning!

## 📧 Contact

For questions or issues, please create an issue in the repository.

---

**Happy Coding! 🚀**
