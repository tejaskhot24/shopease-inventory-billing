// SQL for bills and bill_items lives here (billing logic added in Phase 6).
const pool = require('../config/db');

// Returns products that have stock, for the billing page dropdown.
async function getProductsInStock() {
  const [rows] = await pool.query(
    'SELECT id, name, price, quantity FROM products WHERE quantity > 0 ORDER BY name'
  );
  return rows;
}

module.exports = { getProductsInStock };
