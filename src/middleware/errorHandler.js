// Central error handling: 404 for unknown routes, friendly page for crashes.

// Handles requests that matched no route - shows the 404 page.
function notFound(req, res) {
  res.status(404).render('404');
}

// Catches any error passed via next(err). Logs details server-side but
// never leaks stack traces to the user.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  console.error(err); // full error stays in the server log
  res.status(500).render('error');
}

module.exports = { notFound, errorHandler };
