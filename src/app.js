// ShopEase - inventory and billing app for small shops
const path = require('path');
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const methodOverride = require('method-override');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: false })); // parse form bodies
app.use(methodOverride('_method'));               // allows PUT/DELETE via forms
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
}));
app.use(flash());

// Make flash messages available in every EJS view
app.use((req, res, next) => {
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// Shared helpers available in every EJS view (e.g. formatBillNo(bill.id))
// Formats a bill id as "SE-0008" for display.
app.locals.formatBillNo = (id) => 'SE-' + String(id).padStart(4, '0');

// ---------- Routes ----------
app.use('/', require('./routes/dashboard'));
app.use('/products', require('./routes/products'));
app.use('/bills', require('./routes/bills'));

// 404 for anything not matched, then the central error handler (must be last)
const { notFound, errorHandler } = require('./middleware/errorHandler');
app.use(notFound);
app.use(errorHandler);

// ---------- Start ----------
app.listen(PORT, () => {
  console.log(`ShopEase running at http://localhost:${PORT}`);
});
