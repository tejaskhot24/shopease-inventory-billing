// Handles billing-related HTTP requests.
const billModel = require('../models/billModel');

// Shows the sales history page: all bills, newest first.
async function list(req, res, next) {
  try {
    const bills = await billModel.getAllBills();
    res.render('bills/history', { bills, title: 'Sales History' });
  } catch (err) {
    next(err);
  }
}

// Shows the "new bill" page with a dropdown of in-stock products.
async function newBill(req, res, next) {
  try {
    const products = await billModel.getProductsInStock();
    res.render('bills/new', { products, title: 'New Bill' });
  } catch (err) {
    next(err);
  }
}

// Saves a submitted bill. cartData is a JSON string like
// [{"product_id":3,"quantity":2}] written by billing.js.
async function create(req, res, next) {
  let items;
  try {
    items = JSON.parse(req.body.cartData || '[]');
  } catch (e) {
    req.flash('error', 'Invalid bill data.');
    return res.redirect('/bills/new');
  }

  if (!Array.isArray(items) || items.length === 0) {
    req.flash('error', 'Cannot generate an empty bill.');
    return res.redirect('/bills/new');
  }

  try {
    const billId = await billModel.createBill(req.body.customer_name, items);
    req.flash('success', 'Bill generated.');
    res.redirect(`/bills/${billId}`);
  } catch (err) {
    // err.message is shop-friendly, e.g. "Insufficient stock for Cooking Oil 1L (available: 3)"
    req.flash('error', err.message);
    res.redirect('/bills/new');
  }
}

// Shows the printable bill detail page.
async function show(req, res, next) {
  if (!/^\d+$/.test(req.params.id)) {
    req.flash('error', 'Bill not found.');
    return res.redirect('/bills');
  }
  try {
    const data = await billModel.getBillById(req.params.id);
    if (!data) {
      req.flash('error', 'Bill not found.');
      return res.redirect('/bills');
    }
    res.render('bills/detail', { ...data, title: `Bill #${data.bill.id}` });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, newBill, create, show };
