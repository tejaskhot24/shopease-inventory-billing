// Routes for billing.
const express = require('express');
const router = express.Router();
const billController = require('../controllers/billController');

// GET /bills/new - show the billing page
router.get('/new', billController.newBill);
// POST /bills - save the bill (cartData JSON in the body)
router.post('/', billController.create);
// GET /bills/:id - show the bill detail / printable receipt
router.get('/:id', billController.show);

module.exports = router;
