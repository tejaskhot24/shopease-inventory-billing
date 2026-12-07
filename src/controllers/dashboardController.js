// Handles the dashboard (home page) request.
const reportModel = require('../models/reportModel');

// Shows today's summary, low-stock alerts and top sellers on the home page.
async function dashboard(req, res, next) {
  try {
    const [summary, lowStock, topSellers] = await Promise.all([
      reportModel.getTodaySummary(),
      reportModel.getLowStockProducts(),
      reportModel.getTopSellers(),
    ]);
    res.render('dashboard', { summary, lowStock, topSellers, title: 'Dashboard' });
  } catch (err) {
    next(err);
  }
}

module.exports = { dashboard };
