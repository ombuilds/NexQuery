
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const queryRoutes = require("./routes/queryRoutes");
const schemaRoutes = require("./routes/schemaRoutes");

const { connectMySQL } = require("./config/mysql");
const connectMongoDB = require("./config/mongodb");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/query", queryRoutes);
app.use("/api/schema", schemaRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to QueryCraft API",
    status: "Running",
  });
});

// Start server
const startServer = async () => {
  try {
    await connectMySQL();
    await connectMongoDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`QueryCraft server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
