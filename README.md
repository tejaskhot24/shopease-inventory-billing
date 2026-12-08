# ShopEase

Demo video: https://drive.google.com/file/d/1MC-7aT6hlpq_aQpYoOBD92cvPGkc0g4_/view?usp=drivesdk

## Problem Statement

Small kirana and stationery shopkeepers still track stock and write bills in a
paper notebook. They miss low-stock items until a customer asks, and billing is
slow and error-prone. ShopEase is a simple web app that lets a shopkeeper manage
products, generate bills with automatic stock deduction, see low-stock alerts,
and view sales history and today's summary.

Deliberately out of scope: user login, online payments, and support for
multiple shops.

## Features

- **Products** – list, search by name, add, edit, delete. Rows at or below the
  low-stock threshold are highlighted red. Deleting a product that already has
  sales is blocked with a friendly message (foreign key protection).
- **Billing** – pick products from a searchable table with multi-select,
  set quantities, see a live total, generate a
  printable bill. Stock is deducted automatically inside a database
  transaction, so two billers cannot oversell the same item.
- **Low-stock alerts** – shown on the dashboard with a link to restock.
- **Sales history** – every bill listed newest-first, with a printable receipt
  per bill.
- **Dashboard** – today's bill count and total sales, low-stock count, and the
  top 5 selling items.

## Tech Stack and Why

| Choice | Why |
|---|---|
| Node.js + Express | Simple, readable server code; easy for a beginner to explain line by line. |
| MySQL 8 (`mysql2/promise` pool) | Real relational data with transactions and foreign keys; `mysql2/promise` keeps the code async/await-friendly. |
| EJS | Server-rendered HTML — no build step, no frontend framework, pages are just `.ejs` files. |
| Plain CSS + about 130 lines of vanilla JS (including comments) | Only the billing page needs JavaScript; everything else is simple HTML/CSS. |
| express-session + connect-flash | Flash messages for success/error feedback without extra pages. |
| method-override | Lets HTML forms send PUT/DELETE using normal POST. |

## Database Design

Database: `shopease` (InnoDB, utf8mb4).

**products** – one row per item sold.
`id`, `name` (required, indexed), `category`, `price DECIMAL(10,2) CHECK >= 0`,
`quantity INT CHECK >= 0`, `low_stock_threshold INT DEFAULT 5`.

**bills** – one row per generated bill.
`id`, `customer_name`, `total DECIMAL(10,2)`, `created_at TIMESTAMP`.

**bill_items** – the line items of each bill.
`id`, `bill_id` (FK → bills, cascade delete), `product_id` (FK → products),
`quantity`, `price_at_sale DECIMAL(10,2)`.

`price_at_sale` snapshots the product's price at the moment of sale, so old
receipts stay correct even if the product price changes later.

## Setup

Prerequisites: Node.js (LTS) and MySQL 8.0.16+ (CHECK constraints need 8.0.16+).

```bash
# 1. Clone the repo
git clone https://github.com/tejaskhot24/shopease-inventory-billing.git
cd shopease-inventory-billing

# 2. Load the schema (creates the shopease database and tables)
#    Option A - pipe the file (works in Git Bash / Linux / macOS):
mysql -u root -p < database/schema.sql
#    Option B - inside the MySQL monitor on Windows:
#      mysql -u root -p
#      mysql> source D:/ShopEase/database/schema.sql

# 3. Load sample data
mysql -u root -p shopease < database/seed.sql
#    or inside the monitor:  mysql> source D:/ShopEase/database/seed.sql

# 4. Configure environment
copy .env.example .env        # Windows: copy; macOS/Linux: cp .env.example .env
#    then edit .env and set DB_PASSWORD to your MySQL password

# 5. Install dependencies and run
npm install
npm start
```

Open http://localhost:3000 — the dashboard should show today's summary,
low-stock alerts and top sellers. `npm run dev` runs nodemon for auto-restart,
and `npm run test:db` checks the database connection.

## Routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Dashboard: today's summary, low-stock alerts, top sellers |
| GET | `/products` | Product list with `?search=` filter |
| GET | `/products/new` | Add-product form |
| POST | `/products` | Create product (validated) |
| GET | `/products/:id/edit` | Edit-product form |
| PUT | `/products/:id` | Update product (via method-override) |
| DELETE | `/products/:id` | Delete product (blocked if it has sales) |
| GET | `/bills` | Sales history, newest first |
| GET | `/bills/new` | Billing page with product picker |
| POST | `/bills` | Save bill (cart JSON in `cartData`) |
| GET | `/bills/:id` | Printable bill detail |

## Design Decisions

- **Transaction with `SELECT ... FOR UPDATE`** – when a bill is saved, each
  product row is locked inside one transaction. Two cashiers billing at the
  same time cannot oversell the last unit; the second waits, then sees the
  updated stock. Any failure rolls back the whole bill.
- **Server-side total** – the browser sends only `{product_id, quantity}`.
  Prices and the grand total are recalculated from the database, so a tampered
  form can never change what the customer pays.
- **`price_at_sale`** – the price is copied onto each bill line at sale time,
  keeping old receipts accurate after price changes.
- **Index on `products.name`** – helps exact-name lookups and `ORDER BY name`;
  for large catalogs, a prefix search (`LIKE 'term%'`) or a FULLTEXT index
  would be the next step for faster `LIKE '%term%'` searches.
- **Parameterized queries everywhere** – all user input goes through `?`
  placeholders; nothing is concatenated into SQL, which prevents SQL injection.
- **DECIMAL → Number()** – `mysql2` returns DECIMAL columns as strings, so all
  money math converts with `Number()` first.

## Future Improvements

- Login and roles (shopkeeper vs. manager) with passwords hashed via bcrypt.
- Multi-shop support (a `shops` table and per-shop data isolation).
- Barcode scanning to add products to a bill faster.
- GST/tax support on bills (CGST/SGST fields and reports).
- Automated tests (e.g. supertest + a test database) for the bill transaction.
- A REST API plus a separate React/mobile frontend consuming the same routes.
