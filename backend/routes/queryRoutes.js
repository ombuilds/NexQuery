const express = require("express");
const router = express.Router();

const {
  generateQuery,
  getQueryHistory,
  getQueryById,
  deleteQueryById,
  getQueryStats,
} = require("../controllers/queryController");

const { protect } = require("../middleware/authMiddleware");
const { queryLimiter } = require("../middleware/rateLimit");
const { validate } = require("../middleware/validate");
const {
  questionSchema,
  historyQuerySchema,
  idParamsSchema,
} = require("../validators/schemas");

// Generate and execute SQL
router.post(
  "/",
  protect,
  queryLimiter,
  validate(questionSchema),
  generateQuery
);

// Dashboard statistics
router.get("/stats", protect, getQueryStats);

// Retrieve logged-in user's query history
router.get(
  "/history",
  protect,
  validate(historyQuerySchema, "query"),
  getQueryHistory
);

// Retrieve one history item
router.get(
  "/history/:id",
  protect,
  validate(idParamsSchema, "params"),
  getQueryById
);

// Delete one history item
router.delete(
  "/history/:id",
  protect,
  validate(idParamsSchema, "params"),
  deleteQueryById
);

module.exports = router;
