// Loads environment variables from .env file (keeps secrets out of code)
require('dotenv').config();

const mysql = require('mysql2/promise');

// Creates a shared connection pool so we don't open a new DB connection per request
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'shopease',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true, // fixes MySQL 8.0 caching_sha2_password error
});

module.exports = pool;
