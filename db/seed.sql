INSERT INTO customers (name, email) VALUES
('Ali Reza', 'ali@example.com'),
('Sara Nazari', 'sara@example.com'),
('Mehdi Karimi', 'mehdi@example.com'),
('Fatemeh Ahadi', 'fatemeh@example.com'),
('Hossein Mosavi', 'hossein@example.com'),
('Parisa Rajabi', 'parisa@example.com'),
('Amir Hosseini', 'amir@example.com'),
('Nilufar Moradi', 'nilufar@example.com');

INSERT INTO products (name, category, price) VALUES
('Laptop X', 'Electronics', 1200.00),
('Phone Y', 'Electronics', 800.00),
('Headphones Z', 'Accessories', 150.00),
('Chair A', 'Furniture', 90.00),
('Desk Pro', 'Furniture', 250.00),
('Mouse Wireless', 'Accessories', 45.00),
('Keyboard Mechanical', 'Accessories', 120.00),
('Monitor 27inch', 'Electronics', 350.00),
('Tablet Plus', 'Electronics', 600.00),
('Standing Desk', 'Furniture', 450.00),
('USB-C Hub', 'Accessories', 85.00),
('Webcam HD', 'Electronics', 95.00);

INSERT INTO orders (customer_id, order_date, status) VALUES
(1, '2025-10-01', 'paid'),
(1, '2025-10-10', 'shipped'),
(2, '2025-10-12', 'pending'),
(3, '2025-09-15', 'shipped'),
(4, '2025-10-05', 'paid'),
(4, '2025-10-20', 'pending'),
(5, '2025-09-22', 'cancelled'),
(6, '2025-10-18', 'shipped'),
(7, '2025-10-03', 'paid'),
(7, '2025-10-15', 'paid'),
(8, '2025-09-28', 'shipped'),
(8, '2025-10-22', 'pending'),
(2, '2025-10-25', 'pending'),
(3, '2025-10-08', 'paid');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 1, 1200.00),
(1, 3, 2, 150.00),
(2, 2, 1, 800.00),
(3, 4, 4, 90.00),
(4, 8, 2, 350.00),
(5, 5, 1, 250.00),
(5, 10, 1, 450.00),
(6, 6, 3, 45.00),
(6, 7, 2, 120.00),
(7, 9, 1, 600.00),
(8, 1, 1, 1200.00),
(8, 11, 2, 85.00),
(9, 2, 1, 800.00),
(9, 3, 1, 150.00),
(10, 12, 3, 95.00),
(11, 4, 5, 90.00),
(12, 6, 4, 45.00),
(12, 7, 1, 120.00),
(13, 8, 1, 350.00),
(13, 11, 1, 85.00),
(14, 10, 2, 450.00),
(14, 5, 2, 250.00);

