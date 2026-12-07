// SQL for dashboard reports lives here.
const pool = require('../config/db');

// Returns today's bill count and total sales (only bills created today).
async function getTodaySummary() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS bill_count, COALESCE(SUM(total), 0) AS total_sales
     FROM bills
     WHERE DATE(created_at) = CURDATE()`
  );
  return rows[0];
}

// Returns products whose stock is at or below their low-stock threshold.
async function getLowStockProducts() {
  const [rows] = await pool.query(
    `SELECT id, name, quantity, low_stock_threshold
     FROM products
     WHERE quantity <= low_stock_threshold
     ORDER BY name`
  );
  return rows;
}

// Returns the top 5 products by total quantity sold across all bills.
async function getTopSellers() {
  const [rows] = await pool.query(
    `SELECT p.name, SUM(bi.quantity) AS sold
     FROM bill_items bi
     JOIN products p ON p.id = bi.product_id
     GROUP BY p.id, p.name
     ORDER BY sold DESC
     LIMIT 5`
  );
  return rows;
}

module.exports = { getTodaySummary, getLowStockProducts, getTopSellers };
