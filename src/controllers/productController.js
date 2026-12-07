// Handles product-related HTTP requests.
const productModel = require('../models/productModel');

// Shows the product list page, with optional ?search= filter.
async function list(req, res, next) {
  try {
    const search = req.query.search || '';
    const products = await productModel.getAllProducts(search);
    res.render('products/index', { products, search, title: 'Products' });
  } catch (err) {
    next(err); // pass to the central error handler
  }
}

module.exports = { list };
