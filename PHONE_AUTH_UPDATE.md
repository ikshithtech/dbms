# 📱 Phone Number + Password Authentication Update

## ✅ What's Changed

Your authentication system has been updated to use:
- **Phone Number** (min. 10 digits) instead of email
- **Password** for secure authentication
- Auto-incrementing customer IDs (51, 52, 53... after existing 50 users)

---

## 🔄 System Changes

### 1. Database Schema (`update-schema.sql`)
```sql
-- Added password column
ALTER TABLE customers ADD COLUMN password VARCHAR(255);

-- Made phone number required
ALTER TABLE customers MODIFY COLUMN phone VARCHAR(20) NOT NULL;

-- Added 10-digit minimum constraint
ALTER TABLE customers ADD CONSTRAINT chk_phone_length CHECK (LENGTH(phone) >= 10);
```

### 2. Backend API (`server.js`)
✅ **Signup Endpoint** (`POST /api/customers`)
- Validates phone number is at least 10 digits
- Checks for duplicate phone numbers
- Stores password (plain text for demo - use bcrypt in production!)
- Returns customer_id which auto-increments (51, 52, 53...)

✅ **Login Endpoint** (`POST /api/customers/login`)
- Authenticates with phone number + password
- Validates both fields are provided
- Returns customer data (password excluded)
- Proper error messages for incorrect password

### 3. Frontend Forms (`index.html`)
✅ **Signup Form**
- Phone Number field (required, min 10 digits)
- Password field (required, min 6 characters)
- Email field (optional)
- Name field (required)

✅ **Login Form**
- Phone Number field (required)
- Password field (required)

---

## 📋 Setup Steps

### Step 1: Update Database Schema
```bash
mysql -u root -p mybeauty_db < update-schema.sql
```

This will:
- Add `password` column to existing customers table
- Make `phone` field required
- Add CHECK constraint for 10-digit minimum
- Set default password '123456' for existing 50 customers

### Step 2: Update Frontend
The auth handlers are in `auth-handlers.js`. You need to replace the existing signup and login handlers in `index.html` with the code from this file.

**Find these lines in index.html** (around line 756):
```javascript
signupForm.addEventListener('submit', async (e) => {
    // OLD CODE HERE
});

loginForm.addEventListener('submit', async (e) => {
    // OLD CODE HERE
});
```

**Replace them with the code from `auth-handlers.js`**

### Step 3: Test the System

#### Test Signup (New Customer):
1. Go to http://localhost:3000
2. Click "Profile" → "Sign up"
3. Enter:
   - Name: Test User
   - Phone: 1234567890
   - Email: (optional)
   - Password: test123
4. Click "Create account"
5. You should get customer_id = 51 (or next available)

#### Test Login (Existing Customer):
1. Click "Profile" → "Login"
2. Enter:
   - Phone: (any existing customer's phone)
   - Password: 123456 (default for existing customers)
3. Click "Login"
4. Should log in successfully!

---

## 🔐 Authentication Flow

### Signup Flow:
```
User enters credentials
    ↓
Frontend validates phone (≥10 digits)
    ↓
POST /api/customers with {name, phone, password, email?}
    ↓
Backend checks:
  - Phone number length ≥10
  - Phone not already registered
    ↓
MySQL INSERT INTO customers
    ↓
Returns {customer_id: 51, name, phone}
    ↓
Frontend saves to localStorage
    ↓
User logged in!
```

### Login Flow:
```
User enters phone + password
    ↓
POST /api/customers/login with {phone, password}
    ↓
Backend finds customer by phone
    ↓
Backend verifies password matches
    ↓
Returns {customer_id, name, phone, email, ...}
    ↓
Frontend saves to localStorage
    ↓
User logged in!
```

---

## 📊 Database Structure

```sql
CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,  -- Auto-increments: 1, 2, 3... 51, 52...
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),                           -- Now optional
    phone VARCHAR(20) NOT NULL,                   -- Required, min 10 digits
    password VARCHAR(255) NOT NULL,               -- Required
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🧪 Testing Examples

### Add New Customer (Will be #51)
```bash
curl -X POST http://localhost:3000/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "9876543210",
    "password": "secure123",
    "email": "john@example.com"
  }'
```

**Response:**
```json
{
  "message": "Customer created successfully",
  "customer_id": 51,
  "name": "John Doe",
  "phone": "9876543210"
}
```

### Login with Phone + Password
```bash
curl -X POST http://localhost:3000/api/customers/login \
  -H "Content-Type": application/json" \
  -d '{
    "phone": "9876543210",
    "password": "secure123"
  }'
```

**Response:**
```json
{
  "customer_id": 51,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "city": null,
  "state": null,
  "pincode": null,
  "registration_date": "2025-12-08T13:38:15.000Z"
}
```

### Login with Existing Customer (ID 1-50)
```bash
curl -X POST http://localhost:3000/api/customers/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "<phone_from_customers_csv>",
    "password": "123456"
  }'
```

---

## ⚠️ Important Notes

### 1. Password Security
**Current:** Passwords stored as plain text  
**Production:** Use bcrypt to hash passwords!

```javascript
// Install: npm install bcrypt
const bcrypt = require('bcrypt');

// When creating user:
const hashedPassword = await bcrypt.hash(password, 10);

// When logging in:
const isValid = await bcrypt.compare(password, customer.password);
```

### 2. Phone Number Format
- Accepts any format: `1234567890`, `123-456-7890`, `(123) 456-7890`
- Validates minimum 10 digits after removing non-numeric characters
- Stored as entered (preserves formatting)

### 3. Existing 50 Customers
- All have default password `123456`
- Can login with their phone number + `123456`
- You may want to ask them to reset password on first login

### 4. Auto-Incrementing IDs
- MySQL auto-increments customer_id
- After 50 existing customers, new ones get 51, 52, 53...
- No manual ID assignment needed

---

## 🐛 Troubleshooting

### "Phone number must be at least 10 digits"
- Check that phone has 10+ digits
- Remove spaces, dashes, parentheses - validation counts digits only

### "Phone number already registered"
- This phone is already in database
- Try logging in instead
- Or use a different phone number

### "Incorrect password"
- Check password is correct
- For existing customers (1-50), try password: `123456`
- Password is case-sensitive

### "Phone number not found"
- This phone isn't registered
- Sign up first
- Check for typos in phone number

---

## ✨ Features Summary

| Feature | Status | Details |
|---------|--------|---------|
| Phone Login | ✅ | Min 10 digits required |
| Password Auth | ✅ | Min 6 characters |
| Auto ID | ✅ | 51, 52, 53... after existing 50 |
| Duplicate Check | ✅ | Prevents duplicate phones |
| Error Messages | ✅ | User-friendly error handling |
| Validation | ✅ | Frontend + backend validation |

---

## 📝 Next Steps

1. ✅ Run `update-schema.sql` to update database
2. ✅ Replace auth handlers in `index.html` with code from `auth-handlers.js`
3. ✅ Test signup with new phone number
4. ✅ Test login with phone + password
5. ⚠️ **For Production:** Implement bcrypt password hashing
6. 💡 **Optional:** Add "Forgot Password" feature
7. 💡 **Optional:** Add phone number verification (OTP)

---

**Your authentication system is now ready with phone number + password! 🎉**
