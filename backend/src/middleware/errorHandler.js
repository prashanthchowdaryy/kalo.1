const ApiError = require("../utils/ApiError");

/**
 * Central error handler. Never leaks raw database/driver errors to the
 * client — everything is normalized to { error: { message, details } }.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: { message: err.message, details: err.details || undefined },
    });
  }

  // SQLite constraint violations etc. — log full detail server-side,
  // return a generic message to the client.
  console.error("[unhandled error]", err);
  return res.status(500).json({
    error: { message: "Something went wrong on the server. Please try again." },
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.originalUrl}` } });
}

module.exports = { errorHandler, notFoundHandler };
