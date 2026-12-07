// Routes for product management.
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// GET /products - list all products (supports ?search=term)
router.get('/', productController.list);

module.exports = router;
