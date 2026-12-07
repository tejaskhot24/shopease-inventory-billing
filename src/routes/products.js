// Routes for product management.
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// GET /products - list all products (supports ?search=term)
router.get('/', productController.list);
// GET /products/new - show the add-product form
router.get('/new', productController.newForm);
// POST /products - create a product
router.post('/', productController.create);
// GET /products/:id/edit - show the edit-product form
router.get('/:id/edit', productController.editForm);
// PUT /products/:id - update a product (method-override turns POST?_method=PUT into PUT)
router.put('/:id', productController.update);
// DELETE /products/:id - delete a product
router.delete('/:id', productController.remove);

module.exports = router;
