// Handles billing-related HTTP requests.
const billModel = require('../models/billModel');

// Shows the "new bill" page with a dropdown of in-stock products.
async function newBill(req, res, next) {
  try {
    const products = await billModel.getProductsInStock();
    res.render('bills/new', { products, title: 'New Bill' });
  } catch (err) {
    next(err);
  }
}

module.exports = { newBill };
