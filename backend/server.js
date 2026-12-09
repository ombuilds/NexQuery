require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const queryRoutes = require("./routes/queryRoutes");
const schemaRoutes = require("./routes/schemaRoutes");

const { connectMySQL } = require("./config/mysql");
const connectMongoDB = require("./config/mongodb");
const { validateEnv } = require("./config/env");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.disable("x-powered-by");

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const developmentOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

const allowedOrigins =
  configuredOrigins.length > 0
    ? configuredOrigins
    : developmentOrigins;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "16kb" }));

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/query", queryRoutes);
app.use("/api/schema", schemaRoutes);

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to NexQuery API",
    status: "Running",
  });
});

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    validateEnv();

    await connectMySQL();
    await connectMongoDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`NexQuery server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
