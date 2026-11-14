
const express = require("express");
const router = express.Router();

const {
  generateQuery,
  getQueryHistory,
} = require("../controllers/queryController");

const { protect } = require("../middleware/authMiddleware");
// Generate and execute SQL
router.post("/", protect, generateQuery);

// Retrieve logged-in user's query history
router.get("/history", protect, getQueryHistory);

module.exports = router;
