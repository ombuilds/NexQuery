const { rateLimit } = require("express-rate-limit");

const skipInTests = () => process.env.NODE_ENV === "test";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later.",
  },
});

const queryLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipInTests,
  message: {
    success: false,
    message: "Too many query requests. Please wait a moment and try again.",
  },
});

module.exports = { authLimiter, queryLimiter };
