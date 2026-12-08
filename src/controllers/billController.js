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

// Shows the "new bill" page with a searchable product table of in-stock products.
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

  // customer_name column is VARCHAR(100) - reject anything longer
  const customerName = (req.body.customer_name || '').trim();
  if (customerName.length > 100) {
    req.flash('error', 'Customer name must be 100 characters or fewer.');
    return res.redirect('/bills/new');
  }

  try {
    const billId = await billModel.createBill(customerName, items);
    req.flash('success', 'Bill generated.');
    res.redirect(`/bills/${billId}`);
  } catch (err) {
    // User-friendly errors (bad stock, bad quantity) are safe to show;
    // anything else is logged and hidden so internals never leak.
    if (err.isUserError) {
      req.flash('error', err.message);
    } else {
      console.error(err);
      req.flash('error', 'Could not generate the bill. Please try again.');
    }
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
    res.render('bills/detail', { ...data, title: `Bill ${req.app.locals.formatBillNo(data.bill.id)}` });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, newBill, create, show };
