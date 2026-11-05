const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const { pool } = require("../config/mysql");

router.get("/", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    const mysqlStatus = "Connected";
    const mongoStatus =
      mongoose.connection.readyState === 1 ? "Connected" : "Disconnected";

    res.status(200).json({
      success: true,
      message: "QueryCraft API is healthy",
      databases: {
        mysql: mysqlStatus,
        mongodb: mongoStatus,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database health check failed",
      error: error.message,
    });
  }
});

module.exports = router;