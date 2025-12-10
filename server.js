const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// CSV file paths
const NEW_CUSTOMERS_CSV = path.join(__dirname, 'new.csv');
const OLD_CUSTOMERS_CSV = path.join(__dirname, 'customers.csv');
const NEW_ORDERS_CSV = path.join(__dirname, 'new_order.csv');

// Helper function to get local date in DD/MM/YYYY format
function getLocalDate() {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    return `${day}/${month}/${year}`;
}

// Helper function to get local datetime
function getLocalDateTime() {
    const now = new Date();
    return now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
}

// Helper function to escape CSV field
function escapeCSV(field) {
    if (field === null || field === undefined) return '';
    const str = String(field);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

// Helper function to parse CSV line correctly handling quotes
function parseCSVLine(line) {
    const fields = [];
    let currentField = '';
    let insideQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (insideQuotes && line[i + 1] === '"') {
                // Escaped quote
                currentField += '"';
                i++;
            } else {
                // Toggle quotes
                insideQuotes = !insideQuotes;
            }
        } else if (char === ',' && !insideQuotes) {
            // End of field
            fields.push(currentField);
            currentField = '';
        } else {
            currentField += char;
        }
    }

    fields.push(currentField);
    return fields;
}

// Helper function to append to new.csv
function appendToNewCustomersCSV(customer) {
    const row = [
        escapeCSV(customer.customer_id),
        escapeCSV(customer.name),
        escapeCSV(customer.phone),
        escapeCSV(customer.password),
        escapeCSV(customer.address || ''),
        escapeCSV(customer.floor_number || ''),
        escapeCSV(customer.signup_date),
        escapeCSV('[]')  // Empty order history
    ].join(',') + '\n';

    fs.appendFileSync(NEW_CUSTOMERS_CSV, row);
    console.log(`✅ Added new customer ${customer.customer_id} to new.csv`);
}

// Helper function to append order to new_order.csv
function appendToNewOrdersCSV(order) {
    try {
        const itemsJson = JSON.stringify(order.items);
        const row = [
            escapeCSV(order.order_id),
            escapeCSV(order.customer_id),
            escapeCSV(order.order_date),
            escapeCSV(itemsJson),
            escapeCSV(order.total_amount),
            escapeCSV(order.payment_method),
            escapeCSV(order.delivery_speed),
            escapeCSV(order.status)
        ].join(',') + '\n';

        fs.appendFileSync(NEW_ORDERS_CSV, row);
        console.log(`✅ Added order ${order.order_id} to new_order.csv`);
    } catch (error) {
        console.error('Error writing to new_order.csv:', error);
    }
}

// Helper function to update order history in CSV
function updateOrderHistoryInCSV(csvPath, customerId, orderInfo, isNewCustomer = false) {
    try {
        const content = fs.readFileSync(csvPath, 'utf-8');
        const lines = content.split('\n');
        const header = lines[0];

        let updated = false;
        const newLines = lines.map((line, index) => {
            if (index === 0) return line; // Keep header
            if (!line.trim()) return line; // Skip empty lines

            const fields = parseCSVLine(line);
            const idField = isNewCustomer ? fields[0] : fields[0]; // customer_id column

            if (String(idField) === String(customerId)) {
                // Get the last field (order_history)
                let orderHistory = [];
                const historyField = fields[fields.length - 1];
                try {
                    if (historyField && historyField !== '[]') {
                        orderHistory = JSON.parse(historyField);
                    }
                } catch (e) {
                    orderHistory = [];
                }

                // Add new order
                orderHistory.push(orderInfo);

                // Update the last field with new order history
                fields[fields.length - 1] = JSON.stringify(orderHistory);
                updated = true;

                return fields.map(f => escapeCSV(f)).join(',');
            }
            return line;
        });

        if (updated) {
            fs.writeFileSync(csvPath, newLines.join('\n'));
            console.log(`✅ Updated order history for customer ${customerId} in ${path.basename(csvPath)}`);
        }

        return updated;
    } catch (error) {
        console.error('Error updating order history:', error);
        return false;
    }
}

// Helper function to parse CSV line (handles quoted fields)
function parseCSVLine(line) {
    const fields = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                field += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            fields.push(field);
            field = '';
        } else {
            field += char;
        }
    }
    fields.push(field);

    return fields;
}

// Helper function to check if customer is in new.csv
function isNewCustomer(customerId) {
    try {
        const content = fs.readFileSync(NEW_CUSTOMERS_CSV, 'utf-8');
        const lines = content.split('\n');

        for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue;
            const fields = parseCSVLine(lines[i]);
            if (String(fields[0]) === String(customerId)) {
                return true;
            }
        }
        return false;
    } catch (error) {
        return false;
    }
}

// Helper function to update order status in CSV
function updateOrderStatusInCSV(csvPath, orderId, newStatus) {
    try {
        const content = fs.readFileSync(csvPath, 'utf-8');
        const lines = content.split('\n');
        let updated = false;

        const newLines = lines.map((line, index) => {
            if (index === 0 || !line.trim()) return line;

            const fields = parseCSVLine(line);
            const historyField = fields[fields.length - 1];

            if (historyField && historyField !== '[]') {
                try {
                    let orderHistory = JSON.parse(historyField);
                    orderHistory = orderHistory.map(order => {
                        if (order.order_id === orderId) {
                            order.status = newStatus;
                            updated = true;
                        }
                        return order;
                    });
                    fields[fields.length - 1] = JSON.stringify(orderHistory);
                    return fields.map(f => escapeCSV(f)).join(',');
                } catch (e) {
                    return line;
                }
            }
            return line;
        });

        if (updated) {
            fs.writeFileSync(csvPath, newLines.join('\n'));
            console.log(`✅ Updated order ${orderId} status to '${newStatus}' in ${path.basename(csvPath)}`);
        }
        return updated;
    } catch (error) {
        console.error('Error updating order status in CSV:', error);
        return false;
    }
}

// Schedule auto-status update for order
function scheduleOrderStatusUpdate(orderId, customerId, deliverySpeed) {
    const delayMs = deliverySpeed === 'instant' ? 15 * 60 * 1000 : 3 * 60 * 60 * 1000; // 15 min or 3 hours
    const delayText = deliverySpeed === 'instant' ? '15 minutes' : '3 hours';

    console.log(`⏰ Scheduled status update for order ${orderId} to "delivered" in ${delayText}`);

    setTimeout(async () => {
        try {
            // Update in database
            await promisePool.query(
                'UPDATE orders SET status = ? WHERE order_id = ?',
                ['delivered', orderId]
            );
            console.log(`✅ Order ${orderId} marked as delivered at ${getLocalDateTime()}`);

            // Update in CSV files
            if (isNewCustomer(customerId)) {
                updateOrderStatusInCSV(NEW_CUSTOMERS_CSV, orderId, 'delivered');
            } else {
                updateOrderStatusInCSV(OLD_CUSTOMERS_CSV, orderId, 'delivered');
            }
        } catch (error) {
            console.error(`❌ Failed to update order ${orderId} status:`, error.message);
        }
    }, delayMs);
}

// Product Data (In-Memory)
let productCatalog = [];
const PRODUCTS_CSV_PATH = path.join(__dirname, 'products.csv');

// Robust CSV Parser for Products (handles quoted newlines/commas)
function parseProductsCSV(csvText) {
    const lines = [];
    let field = '';
    let row = [];
    let inQuotes = false;

    // Skip header line logic is handled after parsing or by slicing input if known
    // But here we'll parse everything and remove header later

    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                field += '"';
                i++; // Skip escaped quote
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            row.push(field);
            field = '';
        } else if ((char === '\r' || char === '\n') && !inQuotes) {
            if (char === '\r' && nextChar === '\n') i++; // Handle CRLF
            row.push(field);
            lines.push(row);
            row = [];
            field = '';
        } else {
            field += char;
        }
    }
    if (field || row.length) {
        row.push(field);
        lines.push(row);
    }
    return lines;
}

// Load Products on Startup
function loadProductCatalog() {
    try {
        console.log('🔄 Loading product catalog from CSV...');
        const data = fs.readFileSync(PRODUCTS_CSV_PATH, 'utf8');
        const rows = parseProductsCSV(data);

        // Assume first row is header: product_id,brand,category_name,product_name,price,rating...
        // Map based on known structure from products.csv view
        // 0: product_id, 1: brand, 2: category_name, 3: product_name, 4: price, 5: rating, 6: reviews_count

        // Remove header
        const dataRows = rows.slice(1);

        productCatalog = dataRows.map(r => {
            if (r.length < 5) return null; // Skip malformed
            return {
                product_id: r[0],
                brand: r[1],
                category: r[2], // category_name
                product_name: r[3],
                price: parseFloat(r[4]) || 0,
                rating: parseFloat(r[5]) || 0,
                number_of_reviews: parseInt(r[6]) || 0,
                // Add other fields if needed, but these are core for listing
                image: 'placeholder.jpg' // Default image
            };
        }).filter(p => p !== null);

        console.log(`✅ Loaded ${productCatalog.length} products into memory.`);
    } catch (err) {
        console.error('❌ Failed to load product catalog:', err.message);
    }
}

// Initialize Catalog
loadProductCatalog();

// MySQL Connection Pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'practicesql@2025',
    database: process.env.DB_NAME || 'beauty_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    port: process.env.DB_PORT || 3306
});

const promisePool = pool.promise();

// Test database connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Error connecting to MySQL:', err.message);
    } else {
        console.log('✅ Connected to MySQL database successfully');
        connection.release();
    }
});

// ==================== API ROUTES ====================

// GET all products (SERVED FROM CSV MEMORY)
app.get('/api/products', (req, res) => {
    // Return all products
    // Client-side can filter, or we can add query params if client is too slow.
    // Given 20k items, sending 5MB JSON is acceptable for modern broadband, 
    // but ideally we'd paginate. For now, complying with "make all visible".
    res.json(productCatalog);
});

// GET all customers
app.get('/api/customers', async (req, res) => {
    try {
        const [rows] = await promisePool.query('SELECT * FROM customers');
        res.json(rows);
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ error: 'Failed to fetch customers' });
    }
});

// GET single customer by ID
app.get('/api/customers/:id', async (req, res) => {
    try {
        const [rows] = await promisePool.query(
            'SELECT * FROM customers WHERE customer_id = ? OR `#` = ?',
            [req.params.id, req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Customer not found' });
        }
        const customer = rows[0];
        res.json({
            customer_id: customer.customer_id || customer['#'],
            name: customer['Customer Name'] || customer.name,
            phone: customer.Phone || customer.phone,
            address: customer.address || customer['Residence Address'] || 'Bangalore, Karnataka',
            floor_number: customer.floor_number || Math.floor(Math.random() * 10) + 1
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch customer' });
    }
});

// POST create new customer (signup) - USES `Customer Name` column
app.post('/api/customers', async (req, res) => {
    try {
        const { name, email, phone, password, address, floor_number } = req.body;

        if (!name || !phone || !password) {
            return res.status(400).json({ error: 'Name, phone, and password are required' });
        }

        const phoneDigits = phone.replace(/\D/g, '');
        if (phoneDigits.length < 10) {
            return res.status(400).json({ error: 'Phone number must be at least 10 digits' });
        }

        // Check if phone exists
        const [existing] = await promisePool.query(
            'SELECT * FROM customers WHERE Phone = ?',
            [phone]
        );
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Phone number already registered' });
        }

        // Insert with address fields
        const [result] = await promisePool.query(
            'INSERT INTO customers (`Customer Name`, Phone, password, address, floor_number) VALUES (?, ?, ?, ?, ?)',
            [name, phone, password, address || null, floor_number || null]
        );

        const customerId = result.insertId;

        // Append to new.csv for new customer tracking
        appendToNewCustomersCSV({
            customer_id: customerId,
            name: name,
            phone: phone,
            password: password,
            address: address || '',
            floor_number: floor_number || '',
            signup_date: getLocalDate()
        });

        res.status(201).json({
            message: 'Customer created successfully',
            customer_id: customerId,
            name: name,
            phone: phone,
            address: address,
            floor_number: floor_number
        });
    } catch (error) {
        console.error('Error creating customer:', error);
        res.status(500).json({ error: 'Failed to create customer: ' + error.message });
    }
});


// POST customer login
app.post('/api/customers/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        if (!phone || !password) {
            return res.status(400).json({ error: 'Phone and password are required' });
        }

        // Find by phone - using actual column name
        const [rows] = await promisePool.query(
            'SELECT * FROM customers WHERE Phone = ?',
            [phone]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Phone number not found' });
        }

        const customer = rows[0];

        // Check password
        if (customer.password !== password) {
            return res.status(401).json({ error: 'Incorrect password' });
        }

        // Calculate order count from new.csv (or DB if column exists)
        let orderCount = 0;
        let orderHistory = [];
        try {
            if (fs.existsSync(NEW_CUSTOMERS_CSV)) {
                const content = fs.readFileSync(NEW_CUSTOMERS_CSV, 'utf8');
                const lines = content.split(/\r?\n/).filter(line => line.trim());
                for (let i = 1; i < lines.length; i++) {
                    const fields = parseCSVLine(lines[i]);
                    // Check by ID or Phone (since we have customer object from DB)
                    // field[0] is ID, field[2] is Phone
                    if (fields[0] === String(customer['#'] || customer.customer_id) || fields[2] === (customer.Phone || customer.phone)) {
                        const historyStr = fields[fields.length - 1]; // Last field is order_history
                        if (historyStr && historyStr.startsWith('[')) {
                            orderHistory = JSON.parse(historyStr);
                            orderCount = orderHistory.length;
                        }
                        break;
                    }
                }
            }
        } catch (e) {
            console.error('Error calculating order count for login:', e);
        }

        // Return customer data
        res.json({
            customer_id: customer['#'] || customer.customer_id,
            name: customer['Customer Name'] || customer.name,
            phone: customer.Phone || customer.phone,
            email: customer.email,
            order_count: orderCount,
            order_history: orderHistory
        });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ error: 'Login failed: ' + error.message });
    }
});

// GET all orders (from order_history imported from CSV)
app.get('/api/orders', async (req, res) => {
    try {
        const [rows] = await promisePool.query('SELECT * FROM order_history ORDER BY order_date DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// GET orders by customer ID (from orders table AND CSV files)
app.get('/api/orders/customer/:customerId', async (req, res) => {
    try {
        const customerId = req.params.customerId;
        console.log(`📦 Fetching orders for customer: ${customerId}`);

        // First try the orders table (for new orders in DB)
        let ordersRows = [];
        try {
            const [rows] = await promisePool.query(
                'SELECT order_id, customer_id, order_date, total_amount, payment_method, delivery_speed, status FROM orders WHERE customer_id = ? ORDER BY order_date DESC',
                [customerId]
            );
            ordersRows = rows;
            console.log(`   DB orders table: ${rows.length} orders found`);
        } catch (e) {
            console.log(`   DB orders table error: ${e.message}`);
        }

        // Also check order_history table for old data
        let historyRows = [];
        try {
            const [rows] = await promisePool.query(
                'SELECT order_id, user_id as customer_id, order_date, total_amount, payment_mode as payment_method, delivery_type as delivery_speed, status FROM order_history WHERE user_id = ? ORDER BY order_date DESC',
                [customerId]
            );
            historyRows = rows;
            console.log(`   DB order_history table: ${rows.length} orders found`);
        } catch (e) {
            // order_history table might not exist
        }

        // Also check CSV files for order history
        let csvOrders = [];

        // Check new.csv first
        try {
            if (fs.existsSync(NEW_CUSTOMERS_CSV)) {
                console.log(`   Reading new.csv from ${NEW_CUSTOMERS_CSV}`);
                const content = fs.readFileSync(NEW_CUSTOMERS_CSV, 'utf8');
                const lines = content.split(/\r?\n/).filter(line => line.trim());
                for (let i = 1; i < lines.length; i++) {
                    const fields = parseCSVLine(lines[i]);
                    // console.log(`   Checking customer ${fields[0]}`); // Commented out to reduce noise
                    if (fields[0] === String(customerId)) {
                        console.log(`   Found customer ${customerId} in new.csv`);
                        // Found customer - parse order_history JSON
                        // The order_history is the LAST field
                        const orderHistoryStr = fields[fields.length - 1] || '[]';
                        console.log(`   Raw order history string: ${orderHistoryStr}`);
                        try {
                            const orders = JSON.parse(orderHistoryStr);
                            orders.forEach(order => {
                                csvOrders.push({
                                    order_id: order.order_id,
                                    customer_id: customerId,
                                    order_date: order.date,
                                    total_amount: order.total,
                                    status: order.status,
                                    delivery_speed: order.delivery_type
                                });
                            });
                            console.log(`   new.csv: ${orders.length} orders found`);
                        } catch (e) {
                            console.log(`   new.csv parse error: ${e.message} for string: ${orderHistoryStr}`);
                        }
                        break;
                    }
                }
            } else {
                console.log('   new.csv does not exist');
            }
        } catch (e) {
            console.log(`   new.csv read error: ${e.message}`);
        }

        // Combine all sources and deduplicate by order_id
        const allOrders = [...ordersRows, ...historyRows, ...csvOrders];
        const uniqueOrders = allOrders.filter((order, index, self) =>
            index === self.findIndex(o => o.order_id === order.order_id)
        );

        console.log(`   Total unique orders: ${uniqueOrders.length}`);
        res.json(uniqueOrders);
    } catch (error) {
        console.error('Error fetching customer orders:', error);
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// POST create order
app.post('/api/orders', async (req, res) => {
    const connection = await promisePool.getConnection();
    try {
        await connection.beginTransaction();
        const { customer_id, items, payment_method, delivery_speed } = req.body;

        let total_amount = 0;
        for (const item of items) {
            total_amount += item.unit_price * item.quantity;
        }

        const [orderResult] = await connection.query(
            'INSERT INTO orders (customer_id, order_date, total_amount, payment_method, delivery_speed, status) VALUES (?, NOW(), ?, ?, ?, ?)',
            [customer_id, total_amount, payment_method || 'cod', delivery_speed || 'standard', 'pending']
        );

        const order_id = orderResult.insertId;

        for (const item of items) {
            await connection.query(
                'INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, total_line_price) VALUES (?, ?, ?, ?, ?, ?)',
                [order_id, item.product_id, item.product_name, item.quantity, item.unit_price, item.unit_price * item.quantity]
            );
        }

        await connection.commit();

        // Create order info for CSV tracking
        const orderInfo = {
            order_id: order_id,
            date: getLocalDate(),
            total: total_amount,
            status: 'pending',
            delivery_type: delivery_speed || 'standard'
        };

        // Update order history in appropriate CSV
        if (isNewCustomer(customer_id)) {
            updateOrderHistoryInCSV(NEW_CUSTOMERS_CSV, customer_id, orderInfo, true);

            // Also save full order details to new_order.csv
            appendToNewOrdersCSV({
                order_id: order_id,
                customer_id: customer_id,
                order_date: getLocalDate(),
                items: items,
                total_amount: total_amount,
                payment_method: payment_method || 'cod',
                delivery_speed: delivery_speed || 'standard',
                status: 'pending'
            });
        } else {
            // For old customers, try to update customers.csv (if has order_history column)
            // If not found, just log it
            const updated = updateOrderHistoryInCSV(OLD_CUSTOMERS_CSV, customer_id, orderInfo, false);
            if (!updated) {
                console.log(`ℹ️ Customer ${customer_id} order history not tracked (old customer without order_history column)`);
            }
        }

        // Schedule auto-status update to "delivered"
        const speed = delivery_speed || 'standard';
        scheduleOrderStatusUpdate(order_id, customer_id, speed);

        res.status(201).json({ message: 'Order placed', order_id, total_amount });
    } catch (error) {
        console.error('❌ Order creation error:', error.message, error.code);
        await connection.rollback();
        res.status(500).json({ error: 'Failed to create order: ' + error.message });
    } finally {
        connection.release();
    }
});


// ==================== COMPLAINTS API ====================

// POST create complaint
app.post('/api/complaints', async (req, res) => {
    try {
        const { customer_id, order_id, subject, message } = req.body;
        if (!customer_id || !subject || !message) {
            return res.status(400).json({ error: 'Customer ID, subject and message required' });
        }
        const [result] = await promisePool.query(
            'INSERT INTO complaints (customer_id, order_id, subject, message, status) VALUES (?, ?, ?, ?, ?)',
            [customer_id, order_id || null, subject, message, 'open']
        );
        res.status(201).json({ message: 'Complaint registered', complaint_id: result.insertId });
    } catch (error) {
        console.error('Error creating complaint:', error);
        res.status(500).json({ error: 'Failed to create complaint' });
    }
});

// GET complaints by customer
app.get('/api/complaints/customer/:customerId', async (req, res) => {
    try {
        const [rows] = await promisePool.query(
            'SELECT * FROM complaints WHERE customer_id = ? ORDER BY created_at DESC',
            [req.params.customerId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch complaints' });
    }
});

// Serve pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
app.get('/shop', (req, res) => res.sendFile(path.join(__dirname, 'shop.html')));

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📱 Welcome: http://localhost:${PORT}/welcome.html`);
});
