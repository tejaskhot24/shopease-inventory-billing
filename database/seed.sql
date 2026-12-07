-- ShopEase seed data: realistic kirana/stationery products.
-- A few items are seeded below their low_stock_threshold so alerts show up.
-- (Run after schema.sql: mysql -u root -p shopease < database/seed.sql)

USE shopease;

INSERT INTO products (name, category, price, quantity, low_stock_threshold) VALUES
  ('Basmati Rice 5kg',   'Grocery',   425.00, 40, 10),
  ('Sugar 1kg',          'Grocery',    45.00, 60, 15),
  ('Cooking Oil 1L',     'Grocery',   165.00,  3, 10),   -- LOW STOCK
  ('Toor Dal 1kg',       'Grocery',   140.00, 25,  8),
  ('Aashirvaad Atta 5kg','Grocery',   275.00, 18,  6),
  ('Tata Salt 1kg',      'Grocery',    28.00, 50, 12),
  ('Lux Soap',           'Personal',    38.00,  2, 10),   -- LOW STOCK
  ('Colgate Toothpaste', 'Personal',    95.00, 30,  8),
  ('A4 Paper Ream',      'Stationery',220.00, 12,  5),
  ('Classmate Notebook', 'Stationery', 55.00,  4, 10);   -- LOW STOCK
