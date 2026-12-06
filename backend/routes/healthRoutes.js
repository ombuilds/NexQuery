const express = require("express");
const mongoose = require("mongoose");
const { pool } = require("../config/mysql");

const createHealthRouter = ({ dbPool, getMongoReadyState }) => {
  const router = express.Router();

  router.get("/", async (req, res) => {
    try {
      await dbPool.query("SELECT 1");

      const mysqlStatus = "Connected";
      const mongoStatus =
        getMongoReadyState() === 1 ? "Connected" : "Disconnected";

      const healthy =
        mysqlStatus === "Connected" && mongoStatus === "Connected";

      return res.status(healthy ? 200 : 503).json({
        success: healthy,
        message: healthy
          ? "NexQuery API is healthy"
          : "NexQuery API is degraded",
        uptimeSeconds: Math.round(process.uptime()),
        databases: {
          mysql: mysqlStatus,
          mongodb: mongoStatus,
        },
      });
    } catch (error) {
      return res.status(503).json({
        success: false,
        message: "Database health check failed",
        databases: {
          mysql: "Disconnected",
          mongodb:
            getMongoReadyState() === 1 ? "Connected" : "Disconnected",
        },
      });
    }
  });

  return router;
};

const router = createHealthRouter({
  dbPool: pool,
  getMongoReadyState: () => mongoose.connection.readyState,
});

module.exports = router;
module.exports.createHealthRouter = createHealthRouter;
