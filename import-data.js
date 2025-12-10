const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));

const data = [];
for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === headers.length) {
        const row = {};
        headers.forEach((header, index) => {
            row[header] = values[index];
        });
        data.push(row);
    }
}
return data;
}

// Parse a single CSV line (handles quotes and commas)
function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

async function importData() {
    let connection;

    try {
        console.log('🔌 Connecting to MySQL database...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✅ Connected to MySQL database\n');

        // Disable foreign key checks
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');

        // Import Products
        console.log('📦 Importing products...');
        const products = parseCSV(path.join(__dirname, 'products.csv'));
        let productCount = 0;

        for (const product of products) {
            try {
                await connection.query(
                    'INSERT INTO products (product_id, brand, category, product_name, price, rating, number_of_reviews) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [
                        parseInt(product.id) || null,
                        product.brand || null,
                        product.category || null,
                        product.name || null,
                        parseFloat(product.price) || 0,
                        parseFloat(product.rating) || 0,
                        parseInt(product.number_of_reviews) || 0
                    ]
                );
                productCount++;
                if (productCount % 1000 === 0) {
                    console.log(`   - Imported ${productCount} products...`);
                }
            } catch (err) {
                console.error(`   ⚠️ Error importing product ${product.id}:`, err.message);
            }
        }
        console.log(`✅ Imported ${productCount} products\n`);

        // Import Customers
        console.log('👥 Importing customers...');
        const customers = parseCSV(path.join(__dirname, 'customers.csv'));
        let customerCount = 0;

        for (const customer of customers) {
            try {
                await connection.query(
                    'INSERT INTO customers (customer_id, name, email, phone, city, state, pincode, registration_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [
                        parseInt(customer.customer_id) || null,
                        customer.name || null,
                        customer.email || null,
                        customer.phone || null,
                        customer.city || null,
                        customer.state || null,
                        customer.pincode || null,
                        customer.registration_date || null
                    ]
                );
                customerCount++;
            } catch (err) {
                console.error(`   ⚠️ Error importing customer ${customer.customer_id}:`, err.message);
            }
        }
        console.log(`✅ Imported ${customerCount} customers\n`);

        // Import Orders
        console.log('📋 Importing orders...');
        const orders = parseCSV(path.join(__dirname, 'orders.csv'));
        let orderCount = 0;

        for (const order of orders) {
            try {
                await connection.query(
                    'INSERT INTO orders (order_id, customer_id, order_date, total_amount, payment_method, delivery_speed, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [
                        parseInt(order.order_id) || null,
                        parseInt(order.customer_id) || null,
                        order.order_date || null,
                        parseFloat(order.total_amount) || 0,
                        order.payment_method || 'cod',
                        order.delivery_speed || 'standard',
                        order.status || 'pending'
                    ]
                );
                orderCount++;
            } catch (err) {
                console.error(`   ⚠️ Error importing order ${order.order_id}:`, err.message);
            }
        }
        console.log(`✅ Imported ${orderCount} orders\n`);

        // Import Order Items
        console.log('🛒 Importing order items...');
        const orderItems = parseCSV(path.join(__dirname, 'order_items.csv'));
        let orderItemCount = 0;

        for (const item of orderItems) {
            try {
                await connection.query(
                    'INSERT INTO order_items (order_item_id, order_id, product_id, product_name, quantity, unit_price, total_line_price) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [
                        parseInt(item.order_item_id) || null,
                        parseInt(item.order_id) || null,
                        parseInt(item.product_id) || null,
                        item.product_name || null,
                        parseInt(item.quantity) || 0,
                        parseFloat(item.unit_price) || 0,
                        parseFloat(item.total_line_price) || 0
                    ]
                );
                orderItemCount++;
                if (orderItemCount % 100 === 0) {
                    console.log(`   - Imported ${orderItemCount} order items...`);
                }
            } catch (err) {
                console.error(`   ⚠️ Error importing order item ${item.order_item_id}:`, err.message);
            }
        }
        console.log(`✅ Imported ${orderItemCount} order items\n`);

        // Re-enable foreign key checks
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');

        // Verify counts
        console.log('📊 Verifying data import...');
        const [productRows] = await connection.query('SELECT COUNT(*) as count FROM products');
        const [customerRows] = await connection.query('SELECT COUNT(*) as count FROM customers');
        const [orderRows] = await connection.query('SELECT COUNT(*) as count FROM orders');
        const [orderItemRows] = await connection.query('SELECT COUNT(*) as count FROM order_items');

        console.log(`   - Products: ${productRows[0].count}`);
        console.log(`   - Customers: ${customerRows[0].count}`);
        console.log(`   - Orders: ${orderRows[0].count}`);
        console.log(`   - Order Items: ${orderItemRows[0].count}`);

        console.log('\n🎉 Data import completed successfully!');

    } catch (error) {
        console.error('❌ Error during import:', error);
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n🔌 Database connection closed');
        }
    }
}

// Run import
importData();
