-- ShopEase database schema
-- Creates the database and all tables (run once: mysql -u root -p < database/schema.sql)

CREATE DATABASE IF NOT EXISTS shopease
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE shopease;

-- Products table: one row per item sold in the shop
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) DEFAULT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  quantity INT NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  low_stock_threshold INT NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  INDEX idx_name (name) -- speeds up product search (LIKE '...%')
) ENGINE=InnoDB;

-- Bills table: one row per generated bill
CREATE TABLE IF NOT EXISTS bills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) DEFAULT NULL,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Bill items: which products went into which bill, at what price
CREATE TABLE IF NOT EXISTS bill_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bill_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  price_at_sale DECIMAL(10,2) NOT NULL, -- snapshot of price when sold
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;
