# 🔧 Quick Fix for Login Issue

## Problem Found:
The login handler in `index.html` still has old email-based code and got corrupted during updates.

## Immediate Solution:

### Option 1: Run Schema Update First (CRITICAL)
Before login can work, you MUST update the database:

```bash
# Open MySQL Workbench or command line
mysql -u root -p

# Then run:
USE mybeauty_db;

-- Add password column
ALTER TABLE customers ADD COLUMN password VARCHAR(255) DEFAULT NULL;

-- Make phone NOT NULL
ALTER TABLE customers MODIFY COLUMN phone VARCHAR(20) NOT NULL;

-- Set default password for existing customers
UPDATE customers SET password = '123456' WHERE password IS NULL;

-- Make password NOT NULL  
ALTER TABLE customers MODIFY COLUMN password VARCHAR(255) NOT NULL;
```

### Option 2: Manual Fix in index.html

Find line ~757 in `index.html` where it says:
```javascript
LoginForm.addEventListener('submit', async (e) => {
```

Replace the entire login handler with this:

```javascript
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const phone = loginPhone.value.trim();
    const password = loginPassword.value.trim();

    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
        const response = await fetch('http://localhost:3000/api/customers/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password })
        });

        const result = await response.json();

        if (response.ok) {
            const user = {
                customer_id: result.customer_id,
                name: result.name,
                phone: result.phone
            };
            setStoredUser(user);
            updateProfileUI();
            closeAuthModal();
            profileMenu.classList.remove('open');
            loginForm.reset();
            
            alert(`✅ Welcome back, ${result.name}!`);
        } else {
            if (result.error && result.error.includes('Incorrect password')) {
                alert('❌ Incorrect password');
            } else if (result.error && result.error.includes('not found')) {
                alert('❌ Phone number not found');
            } else {
                alert(`❌ ${result.error || 'Login failed'}`);
            }
        }
    } catch (error) {
        alert('❌ Server not running. Run: npm start');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});
```

## Test Steps:

1. **First**, run the SQL commands above
2. **Then**, restart your server: `npm start`
3. **Finally**, try logging in with:
   - Phone: `9916388488`
   - Password: `123456`

## Why It Wasn't Working:

1. ❌ Database didn't have `password` column yet
2. ❌ Frontend was trying to use `loginEmail` variable that doesn't exist
3. ❌ API call was sending `{ email }` instead of `{ phone, password }`

## After This Fix:

✅ Login will use phone number + password  
✅ Existing customers use password `123456`  
✅ New signups choose their own password  

---

**MOST IMPORTANT:** Run the database update SQL first! Without the `password` column, nothing will work.
