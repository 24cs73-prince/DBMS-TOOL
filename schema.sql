-- ============================================
-- GROCERY MANAGEMENT SYSTEM — DATABASE SCHEMA
-- Supabase (PostgreSQL) — 7 Tables + Sample Data
-- ============================================

-- 1. CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(15),
    address TEXT,
    city VARCHAR(60) DEFAULT 'Ahmedabad',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    description TEXT,
    image_url TEXT
);

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    price NUMERIC(10,2) NOT NULL,
    stock_qty INT DEFAULT 0,
    category_id INT REFERENCES categories(id) ON DELETE SET NULL,
    unit VARCHAR(20) DEFAULT 'piece',
    image_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 4. ORDERS
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_id INT REFERENCES customers(id) ON DELETE CASCADE,
    order_date TIMESTAMP DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','confirmed','delivered','cancelled')),
    total_amount NUMERIC(10,2) DEFAULT 0
);

-- 5. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES orders(id) ON DELETE CASCADE,
    product_id INT REFERENCES products(id) ON DELETE SET NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED
);

-- 6. DELIVERY AGENTS
CREATE TABLE IF NOT EXISTS delivery_agents (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(15),
    vehicle_type VARCHAR(30) DEFAULT 'bike',
    is_available BOOLEAN DEFAULT TRUE,
    rating NUMERIC(2,1) DEFAULT 5.0,
    joined_at TIMESTAMP DEFAULT NOW()
);

-- 7. PAYMENTS
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES orders(id) ON DELETE CASCADE,
    amount NUMERIC(10,2) NOT NULL,
    payment_method VARCHAR(30) DEFAULT 'UPI' CHECK (payment_method IN ('UPI','Card','Cash','Wallet')),
    payment_date TIMESTAMP DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('completed','pending','failed'))
);

-- ============================================
-- DISABLE ROW LEVEL SECURITY (for lab project)
-- ============================================
ALTER TABLE customers DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE order_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_agents DISABLE ROW LEVEL SECURITY;
ALTER TABLE payments DISABLE ROW LEVEL SECURITY;

-- ============================================
-- SAMPLE DATA
-- ============================================

-- Categories
INSERT INTO categories (name, description, image_url) VALUES
('Fruits & Vegetables', 'Fresh fruits and green vegetables', 'https://cdn-icons-png.flaticon.com/512/415/415682.png'),
('Dairy & Breakfast', 'Milk, bread, eggs, butter, cheese', 'https://cdn-icons-png.flaticon.com/512/3050/3050158.png'),
('Snacks & Beverages', 'Chips, biscuits, cold drinks, juices', 'https://cdn-icons-png.flaticon.com/512/2553/2553691.png'),
('Cleaning & Household', 'Detergent, soap, cleaning supplies', 'https://cdn-icons-png.flaticon.com/512/995/995053.png'),
('Atta, Rice & Dal', 'Grains, flour, pulses, rice', 'https://cdn-icons-png.flaticon.com/512/5787/5787016.png'),
('Personal Care', 'Shampoo, toothpaste, skincare', 'https://cdn-icons-png.flaticon.com/512/2553/2553642.png');

-- Customers
INSERT INTO customers (name, email, phone, address, city) VALUES
('Aarav Patel', 'aarav@gmail.com', '9876543210', '12 MG Road, Navrangpura', 'Ahmedabad'),
('Priya Sharma', 'priya.s@gmail.com', '9876543211', '45 SG Highway, Bodakdev', 'Ahmedabad'),
('Rohan Mehta', 'rohan.m@gmail.com', '9876543212', '78 Law Garden', 'Ahmedabad'),
('Sneha Desai', 'sneha.d@gmail.com', '9876543213', '23 Prahlad Nagar', 'Gandhinagar'),
('Vikram Singh', 'vikram.s@gmail.com', '9876543214', '56 Satellite Road', 'Ahmedabad'),
('Meera Joshi', 'meera.j@gmail.com', '9876543215', '89 CG Road', 'Vadodara'),
('Arjun Reddy', 'arjun.r@gmail.com', '9876543216', '34 Ashram Road', 'Surat'),
('Kavya Nair', 'kavya.n@gmail.com', '9876543217', '67 Ellis Bridge', 'Ahmedabad');

-- Products
INSERT INTO products (name, price, stock_qty, category_id, unit, image_url) VALUES
('Fresh Banana (1 dozen)', 40.00, 150, 1, 'dozen', 'https://cdn-icons-png.flaticon.com/512/415/415733.png'),
('Tomato (1 kg)', 30.00, 200, 1, 'kg', 'https://cdn-icons-png.flaticon.com/512/1202/1202125.png'),
('Onion (1 kg)', 35.00, 180, 1, 'kg', 'https://cdn-icons-png.flaticon.com/512/1202/1202077.png'),
('Apple (1 kg)', 180.00, 80, 1, 'kg', 'https://cdn-icons-png.flaticon.com/512/415/415682.png'),
('Amul Taza Milk (1L)', 60.00, 300, 2, 'litre', 'https://cdn-icons-png.flaticon.com/512/3050/3050158.png'),
('Amul Butter (500g)', 270.00, 100, 2, 'pack', 'https://cdn-icons-png.flaticon.com/512/3050/3050132.png'),
('Brown Bread', 45.00, 120, 2, 'pack', 'https://cdn-icons-png.flaticon.com/512/3670/3670569.png'),
('Eggs (12 pcs)', 84.00, 90, 2, 'tray', 'https://cdn-icons-png.flaticon.com/512/1864/1864584.png'),
('Lays Classic Chips', 20.00, 250, 3, 'pack', 'https://cdn-icons-png.flaticon.com/512/2553/2553691.png'),
('Coca Cola (750ml)', 40.00, 200, 3, 'bottle', 'https://cdn-icons-png.flaticon.com/512/3076/3076186.png'),
('Parle-G Biscuits', 10.00, 400, 3, 'pack', 'https://cdn-icons-png.flaticon.com/512/2553/2553651.png'),
('Surf Excel (1kg)', 210.00, 70, 4, 'pack', 'https://cdn-icons-png.flaticon.com/512/995/995053.png'),
('Vim Dishwash Bar', 30.00, 150, 4, 'piece', 'https://cdn-icons-png.flaticon.com/512/995/995016.png'),
('Aashirvaad Atta (5kg)', 280.00, 60, 5, 'bag', 'https://cdn-icons-png.flaticon.com/512/5787/5787016.png'),
('Toor Dal (1kg)', 160.00, 90, 5, 'kg', 'https://cdn-icons-png.flaticon.com/512/5787/5787069.png'),
('Basmati Rice (1kg)', 120.00, 110, 5, 'kg', 'https://cdn-icons-png.flaticon.com/512/5787/5787049.png'),
('Dove Shampoo (340ml)', 230.00, 80, 6, 'bottle', 'https://cdn-icons-png.flaticon.com/512/2553/2553642.png'),
('Colgate Toothpaste', 95.00, 130, 6, 'tube', 'https://cdn-icons-png.flaticon.com/512/2553/2553627.png');

-- Orders
INSERT INTO orders (customer_id, order_date, status, total_amount) VALUES
(1, '2026-03-01 10:30:00', 'delivered', 475.00),
(2, '2026-03-03 14:15:00', 'delivered', 830.00),
(3, '2026-03-05 09:00:00', 'confirmed', 320.00),
(1, '2026-03-08 18:45:00', 'pending', 1150.00),
(4, '2026-03-10 11:20:00', 'delivered', 560.00),
(5, '2026-03-12 16:00:00', 'cancelled', 290.00),
(2, '2026-03-15 08:30:00', 'pending', 740.00),
(6, '2026-03-17 12:00:00', 'confirmed', 420.00),
(7, '2026-03-19 20:00:00', 'delivered', 1580.00),
(3, '2026-03-21 07:45:00', 'pending', 360.00);

-- Order Items
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 2, 40.00),
(1, 5, 3, 60.00),
(1, 7, 1, 45.00),
(1, 9, 5, 20.00),
(2, 4, 2, 180.00),
(2, 6, 1, 270.00),
(2, 8, 1, 84.00),
(2, 17, 1, 230.00),
(3, 2, 3, 30.00),
(3, 3, 2, 35.00),
(3, 11, 10, 10.00),
(3, 13, 2, 30.00),
(4, 14, 2, 280.00),
(4, 15, 1, 160.00),
(4, 16, 1, 120.00),
(4, 12, 1, 210.00),
(5, 5, 5, 60.00),
(5, 7, 2, 45.00),
(5, 18, 1, 95.00),
(5, 10, 3, 40.00),
(6, 9, 5, 20.00),
(6, 11, 10, 10.00),
(6, 10, 2, 40.00),
(7, 4, 3, 180.00),
(7, 17, 1, 230.00),
(8, 1, 3, 40.00),
(8, 2, 5, 30.00),
(8, 3, 3, 35.00),
(9, 14, 3, 280.00),
(9, 6, 2, 270.00),
(9, 15, 1, 160.00),
(10, 5, 2, 60.00),
(10, 7, 1, 45.00),
(10, 9, 8, 20.00);

-- Delivery Agents
INSERT INTO delivery_agents (name, phone, vehicle_type, is_available, rating) VALUES
('Raju Kumar', '9998887770', 'bike', TRUE, 4.8),
('Suresh Yadav', '9998887771', 'scooter', FALSE, 4.5),
('Amit Verma', '9998887772', 'bike', TRUE, 4.9),
('Deepak Jain', '9998887773', 'cycle', TRUE, 4.2),
('Manoj Tiwari', '9998887774', 'bike', FALSE, 4.7);

-- Payments
INSERT INTO payments (order_id, amount, payment_method, payment_date, status) VALUES
(1, 475.00, 'UPI', '2026-03-01 10:35:00', 'completed'),
(2, 830.00, 'Card', '2026-03-03 14:20:00', 'completed'),
(3, 320.00, 'UPI', '2026-03-05 09:05:00', 'completed'),
(4, 1150.00, 'Wallet', '2026-03-08 18:50:00', 'pending'),
(5, 560.00, 'Cash', '2026-03-10 11:25:00', 'completed'),
(6, 290.00, 'UPI', '2026-03-12 16:05:00', 'failed'),
(7, 740.00, 'Card', '2026-03-15 08:35:00', 'pending'),
(8, 420.00, 'UPI', '2026-03-17 12:05:00', 'completed'),
(9, 1580.00, 'Card', '2026-03-19 20:05:00', 'completed'),
(10, 360.00, 'Cash', '2026-03-21 07:50:00', 'pending');

-- ============================================
-- VIEW: Order Summary
-- ============================================
CREATE OR REPLACE VIEW order_summary_view AS
SELECT 
    o.id AS order_id,
    c.name AS customer_name,
    c.city,
    o.order_date,
    o.status AS order_status,
    o.total_amount,
    p.payment_method,
    p.status AS payment_status
FROM orders o
JOIN customers c ON o.customer_id = c.id
LEFT JOIN payments p ON o.id = p.order_id;
