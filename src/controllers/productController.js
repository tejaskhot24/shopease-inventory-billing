// Handles product-related HTTP requests.
const productModel = require('../models/productModel');

// Validates the product form fields. Returns an error message or null.
function validateProduct(body) {
  const { name, category, price, quantity, low_stock_threshold } = body;

  if (!name || !name.trim()) return 'Product name is required.';
  if (name.trim().length > 100) return 'Product name must be 100 characters or fewer.';
  if (category && category.trim().length > 50) return 'Category must be 50 characters or fewer.';
  if (price === '' || isNaN(Number(price)) || Number(price) < 0 || Number(price) > 99999999.99)
    return 'Price must be a number between 0 and 99,999,999.99.';
  if (quantity === '' || quantity === undefined || quantity === null)
    return 'Quantity is required.';
  if (!Number.isInteger(Number(quantity)) || Number(quantity) < 0 || Number(quantity) > 1000000)
    return 'Quantity must be a whole number between 0 and 1,000,000.';
  if (low_stock_threshold === '' || low_stock_threshold === undefined || low_stock_threshold === null)
    return 'Low-stock threshold is required.';
  if (!Number.isInteger(Number(low_stock_threshold)) || Number(low_stock_threshold) < 0 ||
      Number(low_stock_threshold) > 1000000)
    return 'Low-stock threshold must be a whole number between 0 and 1,000,000.';

  return null;
}

// Pulls clean, typed values out of the request body.
function parseProduct(body) {
  return {
    name: body.name.trim(),
    category: body.category ? body.category.trim() : '',
    price: Number(body.price),
    quantity: Number(body.quantity),
    low_stock_threshold: Number(body.low_stock_threshold),
  };
}

// Returns true if the :id param is a plain number (guards against /products/abc/edit).
function isValidId(id) {
  return /^\d+$/.test(id);
}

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

// Shows the empty "add product" form.
function newForm(req, res) {
  res.render('products/form', { product: {}, title: 'Add Product' });
}

// Creates a product from the submitted form.
async function create(req, res, next) {
  const error = validateProduct(req.body);
  if (error) {
    // Re-render the form with the user's values and the error message.
    // res.locals wins over render data, so set it directly (flash only
    // survives redirects, and this is a direct render anyway).
    res.locals.error = [error];
    return res.render('products/form', { product: req.body, title: 'Add Product' });
  }

  try {
    await productModel.createProduct(parseProduct(req.body));
    req.flash('success', 'Product added.');
    res.redirect('/products');
  } catch (err) {
    next(err);
  }
}

// Shows the "edit product" form pre-filled with existing values.
async function editForm(req, res, next) {
  if (!isValidId(req.params.id)) return res.status(404).render('404');
  try {
    const product = await productModel.getProductById(req.params.id);
    if (!product) return res.status(404).render('404');
    res.render('products/form', { product, title: 'Edit Product' });
  } catch (err) {
    next(err);
  }
}

// Updates an existing product.
async function update(req, res, next) {
  if (!isValidId(req.params.id)) return res.status(404).render('404');
  const error = validateProduct(req.body);
  if (error) {
    res.locals.error = [error];
    return res.render('products/form', { product: { id: req.params.id, ...req.body }, title: 'Edit Product' });
  }

  try {
    await productModel.updateProduct(req.params.id, parseProduct(req.body));
    req.flash('success', 'Product updated.');
    res.redirect('/products');
  } catch (err) {
    next(err);
  }
}

// Deletes a product, with a friendly message if it has sales history.
async function remove(req, res, next) {
  if (!isValidId(req.params.id)) return res.status(404).render('404');
  try {
    await productModel.deleteProduct(req.params.id);
    req.flash('success', 'Product deleted.');
  } catch (err) {
    req.flash('error', err.isFkError ? err.message : 'Could not delete product.');
  }
  res.redirect('/products');
}

module.exports = { list, newForm, create, editForm, update, remove };
