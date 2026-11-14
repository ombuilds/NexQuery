
const express = require("express");
const router = express.Router();

const { getSchema } = require("../controllers/schemaController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getSchema);

module.exports = router;
