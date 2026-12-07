// Routes for billing.
const express = require('express');
const router = express.Router();
const billController = require('../controllers/billController');

// GET /bills/new - show the billing page
router.get('/new', billController.newBill);

module.exports = router;
