const AppError = require("../utils/AppError");

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (error, req, res, next) => {
  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error";
  let details = error.details;

  if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload";
  }

  if (error.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }

  // Convert common Mongoose errors into user-friendly responses.
  if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier";
  }

  if (error.name === "ValidationError" && error.errors) {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that value already exists";
  }

  // Never leak unexpected internal error messages to clients.
  if (
    statusCode >= 500 &&
    error.name !== "AppError"
  ) {
    message = "Internal server error";
  }

  if (statusCode >= 500) {
    console.error("Unhandled API error:", error);
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.errors = details;
  }

  // Do not expose stack traces or raw database errors to clients.
  if (process.env.NODE_ENV !== "production" && statusCode >= 500) {
    response.debug = error.message;
  }

  return res.status(statusCode).json(response);
};

module.exports = { notFound, errorHandler };
