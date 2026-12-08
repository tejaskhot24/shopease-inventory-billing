// All SQL for the products table lives here.
const pool = require('../config/db');

// Returns all products, optionally filtered by a name search (LIKE).
// search is wrapped in %...% so "ric" matches "Basmati Rice 5kg".
// % and _ are escaped so they match literally instead of acting as wildcards.
async function getAllProducts(search = '') {
  let sql = 'SELECT * FROM products';
  const params = [];

  if (search) {
    // Escape LIKE special chars: \ first, then % and _
    const escaped = search.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
    sql += " WHERE name LIKE ? ESCAPE '\\\\'";
    params.push(`%${escaped}%`); // parameterized - never concatenated into SQL
  }

  sql += ' ORDER BY name';
  const [rows] = await pool.query(sql, params);
  return rows;
}

// Returns one product by id, or null if it doesn't exist.
async function getProductById(id) {
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] || null;
}

// Inserts a new product and returns its new id.
async function createProduct({ name, category, price, quantity, low_stock_threshold }) {
  const [result] = await pool.query(
    'INSERT INTO products (name, category, price, quantity, low_stock_threshold) VALUES (?, ?, ?, ?, ?)',
    [name, category || null, price, quantity, low_stock_threshold]
  );
  return result.insertId;
}

// Updates an existing product's fields.
async function updateProduct(id, { name, category, price, quantity, low_stock_threshold }) {
  await pool.query(
    'UPDATE products SET name = ?, category = ?, price = ?, quantity = ?, low_stock_threshold = ? WHERE id = ?',
    [name, category || null, price, quantity, low_stock_threshold, id]
  );
}

// Deletes a product. Throws a friendly error if it has sales history
// (MySQL error 1451 = foreign key constraint fails because bill_items reference it).
async function deleteProduct(id) {
  try {
    await pool.query('DELETE FROM products WHERE id = ?', [id]);
  } catch (err) {
    if (err.errno === 1451) {
      const friendly = new Error("This product has sales history and can't be deleted.");
      friendly.isFkError = true;
      throw friendly;
    }
    throw err;
  }
}

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };
