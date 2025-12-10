## Quick Database Fix

Run this in MySQL Workbench or command line:

```sql
USE beauty_db;

-- Add password column if missing
ALTER TABLE customers ADD COLUMN password VARCHAR(255) DEFAULT '123456';

-- Update existing records
UPDATE customers SET password = '123456' WHERE password IS NULL;
```

Then restart: `npm start`
