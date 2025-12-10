const mysql = require('mysql2/promise');

async function checkDatabase() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: 'practicesql@2025',
        database: 'beauty_db'
    });

    try {
        console.log('📋 Checking customers table structure...\n');

        // Show table structure
        const [columns] = await connection.query('DESCRIBE customers');
        console.log('Current columns:');
        console.table(columns);

        // Count rows
        const [count] = await connection.query('SELECT COUNT(*) as total FROM customers');
        console.log(`\n📊 Total customers: ${count[0].total}`);

        // Show first few rows
        if (count[0].total > 0) {
            const [rows] = await connection.query('SELECT * FROM customers LIMIT 3');
            console.log('\n👥 Sample data:');
            console.table(rows);
        } else {
            console.log('\n⚠️  Table is EMPTY! No customers in database.');
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.code === 'ER_NO_SUCH_TABLE') {
            console.log('\n⚠️  Table "customers" does not exist!');
            console.log('\nRun this SQL to create it:');
            console.log(`
CREATE TABLE customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(10),
  registration_date DATETIME DEFAULT CURRENT_TIMESTAMP
);
      `);
        }
    } finally {
        await connection.end();
    }
}

checkDatabase();
