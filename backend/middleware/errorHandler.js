function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Global error handler (4 parameters required by Express)
function errorHandler(err, req, res, next) {
  // Handle Mongoose validation or duplicate key errors cleanly
  if (err.name === "ValidationError") {
    const firstMessage = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
    return res.status(400).json({
      success: false,
      message: firstMessage || "Validation error",
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate record already exists",
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal server error",
  });
}

module.exports = { notFoundHandler, errorHandler };
