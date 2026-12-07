// Quick DB connection test: run with `npm run test:db`
// Prints "DB connection OK, products: N" if credentials in .env are correct.
require('dotenv').config();
const pool = require('./db');

async function testConnection() {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS total FROM products');
    console.log(`DB connection OK, products: ${rows[0].total}`);
  } catch (err) {
    console.error('DB connection FAILED:', err.message);
    console.error('Check your .env file (DB_HOST, DB_USER, DB_PASSWORD, DB_NAME).');
  } finally {
    await pool.end(); // close the pool so the script can exit
  }
}

testConnection();
