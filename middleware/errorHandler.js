// 404 handler: runs when no route matched.
function notFound(req, res, next) {
  const err = new Error(`Page not found: ${req.originalUrl}`);
  err.status = 404;
  next(err);
}

// Central error handler (4 arguments = Express error middleware).
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = status === 500 ? 'Something went wrong on our side.' : err.message;
  if (status === 500) console.error(err);

  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({ error: message });
  }
  res.status(status).render('error', { title: `Error ${status}`, status, message });
}

module.exports = { notFound, errorHandler };
