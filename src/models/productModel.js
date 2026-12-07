// All SQL for the products table lives here.
const pool = require('../config/db');

// Returns all products, optionally filtered by a name search (LIKE).
// search is wrapped in %...% so "ric" matches "Basmati Rice 5kg".
async function getAllProducts(search = '') {
  let sql = 'SELECT * FROM products';
  const params = [];

  if (search) {
    sql += ' WHERE name LIKE ?';
    params.push(`%${search}%`); // parameterized - never concatenated into SQL
  }

  sql += ' ORDER BY name';
  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = { getAllProducts };
