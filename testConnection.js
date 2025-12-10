console.error('❌ Connection failed:', err.message);
console.log('\n⚠️  Please check:');
console.log('   1. MySQL server is running');
console.log('   2. Database "mybeauty_db" exists');
console.log('   3. Username and password are correct');
console.log('   4. Run: mysql -u root -p < database-schema.sql');
process.exit(1);
    }

console.log('✅ Successfully connected to MySQL database!');
console.log(`   - Host: ${connection.config.host}`);
console.log(`   - User: ${connection.config.user}`);
console.log(`   - Database: ${connection.config.database}\n`);

// Test query
connection.query('SHOW TABLES', (err, results) => {
    if (err) {
        console.error('❌ Query failed:', err.message);
    } else {
        console.log('📋 Tables in database:');
        if (results.length === 0) {
            console.log('   (No tables found - run database-schema.sql first)');
        } else {
            results.forEach(row => {
                const tableName = Object.values(row)[0];
                console.log(`   - ${tableName}`);
            });
        }
    }

    connection.end(() => {
        console.log('\n🔌 Connection closed');
    });
});
});
