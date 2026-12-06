-- NexQuery demo data
-- Generated from the live MySQL demo database.

USE `querycraft_demo`;

SET FOREIGN_KEY_CHECKS = 0;

-- categories: 3 rows
INSERT INTO `categories` (`category_id`, `category_name`) VALUES
  (1, 'Electronics'),
  (2, 'Accessories'),
  (3, 'Furniture');

-- customers: 6 rows
INSERT INTO `customers` (`customer_id`, `customer_name`, `email`, `city`, `created_at`) VALUES
  (1, 'Rahul Sharma', 'rahul@example.com', 'Pune', '2026-11-04 17:34:33'),
  (2, 'Priya Patel', 'priya@example.com', 'Mumbai', '2026-11-04 17:34:33'),
  (3, 'Amit Verma', 'amit@example.com', 'Delhi', '2026-11-04 17:34:33'),
  (4, 'Sneha Joshi', 'sneha@example.com', 'Pune', '2026-11-04 17:34:33'),
  (5, 'Karan Mehta', 'karan@example.com', 'Bangalore', '2026-11-04 17:34:33'),
  (6, 'Neha Singh', 'neha@example.com', 'Mumbai', '2026-11-04 17:34:33');

-- products: 8 rows
INSERT INTO `products` (`product_id`, `product_name`, `category_id`, `price`, `stock`) VALUES
  (1, 'Laptop', 1, '55000.00', 15),
  (2, 'Smartphone', 1, '25000.00', 30),
  (3, 'Monitor', 1, '12000.00', 20),
  (4, 'Keyboard', 2, '1500.00', 50),
  (5, 'Mouse', 2, '800.00', 60),
  (6, 'Office Chair', 3, '7500.00', 12),
  (7, 'Headphones', 2, '2500.00', 25),
  (8, 'Tablet', 1, '18000.00', 18);

-- orders: 10 rows
INSERT INTO `orders` (`order_id`, `customer_id`, `order_date`, `status`) VALUES
  (1, 1, '2026-01-04 18:30:00', 'Delivered'),
  (2, 2, '2026-01-11 18:30:00', 'Delivered'),
  (3, 3, '2026-02-02 18:30:00', 'Delivered'),
  (4, 1, '2026-02-14 18:30:00', 'Pending'),
  (5, 4, '2026-03-09 18:30:00', 'Delivered'),
  (6, 5, '2026-03-17 18:30:00', 'Cancelled'),
  (7, 6, '2026-04-01 18:30:00', 'Delivered'),
  (8, 2, '2026-04-14 18:30:00', 'Delivered'),
  (9, 3, '2026-04-30 18:30:00', 'Pending'),
  (10, 5, '2026-05-11 18:30:00', 'Delivered');

-- order_items: 16 rows
INSERT INTO `order_items` (`item_id`, `order_id`, `product_id`, `quantity`, `unit_price`) VALUES
  (1, 1, 1, 1, '55000.00'),
  (2, 1, 4, 2, '1500.00'),
  (3, 2, 2, 1, '25000.00'),
  (4, 2, 5, 2, '800.00'),
  (5, 3, 3, 2, '12000.00'),
  (6, 3, 7, 1, '2500.00'),
  (7, 4, 8, 1, '18000.00'),
  (8, 5, 6, 2, '7500.00'),
  (9, 5, 5, 3, '800.00'),
  (10, 6, 1, 1, '55000.00'),
  (11, 7, 2, 2, '25000.00'),
  (12, 7, 7, 2, '2500.00'),
  (13, 8, 4, 3, '1500.00'),
  (14, 8, 5, 2, '800.00'),
  (15, 9, 3, 1, '12000.00'),
  (16, 10, 8, 2, '18000.00');

SET FOREIGN_KEY_CHECKS = 1;
