// SQL for bills and bill_items lives here.
const pool = require('../config/db');

// Returns products that have stock, for the billing page's searchable product table.
async function getProductsInStock() {
  const [rows] = await pool.query(
    'SELECT id, name, price, quantity FROM products WHERE quantity > 0 ORDER BY name'
  );
  return rows;
}

// Creates a bill inside ONE transaction on a dedicated connection.
// Steps: merge duplicate lines, lock each product row (FOR UPDATE) in a fixed
// order, verify stock, compute the total from DATABASE prices (never trust
// the browser), insert the bill and its items, decrement stock, then commit.
// Any error rolls everything back. Returns the new bill id.
async function createBill(customerName, items) {
  const conn = await pool.getConnection(); // dedicated connection for the transaction
  try {
    await conn.beginTransaction();

    // Merge duplicate product lines (sum quantities) and sort by product_id.
    // Sorting means concurrent bills always lock rows in the same order,
    // which avoids deadlocks between two transactions.
    const merged = new Map(); // product_id -> total quantity
    for (const item of items) {
      const id = Number(item.product_id);
      const qty = Number(item.quantity);
      merged.set(id, (merged.get(id) || 0) + qty);
    }
    const sortedIds = [...merged.keys()].sort((a, b) => a - b);

    let total = 0;
    const billItems = []; // collected with DB prices for the insert below

    // Lock and validate each product, one at a time
    for (const productId of sortedIds) {
      const quantity = merged.get(productId);

      // FOR UPDATE locks the row so two billers can't oversell the same stock
      const [rows] = await conn.query(
        'SELECT id, name, price, quantity FROM products WHERE id = ? FOR UPDATE',
        [productId]
      );
      const product = rows[0];

      // Errors the shopkeeper can act on get isUserError so the controller
      // can show them; unexpected DB errors stay hidden.
      const userError = (msg) => { const e = new Error(msg); e.isUserError = true; return e; };

      if (!product) throw userError('Product not found.');
      if (!Number.isInteger(quantity) || quantity < 1) throw userError('Invalid quantity.');
      if (product.quantity < quantity) {
        // mysql2 returns DECIMAL as a string - convert before comparing/printing
        throw userError(`Insufficient stock for ${product.name} (available: ${Number(product.quantity)})`);
      }

      const price = Number(product.price); // price from DB, not from the browser
      total += price * quantity;
      billItems.push({ product_id: productId, quantity, price_at_sale: price });
    }

    // Insert the bill header
    const [billResult] = await conn.query(
      'INSERT INTO bills (customer_name, total) VALUES (?, ?)',
      [customerName || null, total.toFixed(2)]
    );
    const billId = billResult.insertId;

    // Insert each bill line with the price snapshot at sale time
    for (const item of billItems) {
      await conn.query(
        'INSERT INTO bill_items (bill_id, product_id, quantity, price_at_sale) VALUES (?, ?, ?, ?)',
        [billId, item.product_id, item.quantity, item.price_at_sale]
      );
      // Deduct the sold quantity from stock
      await conn.query(
        'UPDATE products SET quantity = quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );
    }

    await conn.commit();
    return billId;
  } catch (err) {
    await conn.rollback(); // undo everything if any step failed
    throw err;
  } finally {
    conn.release(); // always return the connection to the pool
  }
}

// Returns all bills newest-first, each with its number of line items.
async function getAllBills() {
  const [rows] = await pool.query(
    `SELECT b.id, b.customer_name, b.total, b.created_at,
            (SELECT COUNT(*) FROM bill_items bi WHERE bi.bill_id = b.id) AS item_count
     FROM bills b
     ORDER BY b.created_at DESC, b.id DESC`
  );
  return rows;
}

// Returns a bill plus its items (with product names), or null if not found.
async function getBillById(id) {
  const [billRows] = await pool.query('SELECT * FROM bills WHERE id = ?', [id]);
  if (billRows.length === 0) return null;

  const [items] = await pool.query(
    `SELECT bi.quantity, bi.price_at_sale, p.name
     FROM bill_items bi
     JOIN products p ON p.id = bi.product_id
     WHERE bi.bill_id = ?`,
    [id]
  );

  return { bill: billRows[0], items };
}

module.exports = { getProductsInStock, createBill, getBillById, getAllBills };
