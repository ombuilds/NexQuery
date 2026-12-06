class AppError extends Error {
  constructor(message, statusCode = 500, details = undefined) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;

    if (details) {
      this.details = details;
    }

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = AppError;
