const REQUIRED_ENV_VARS = [
  "MYSQL_HOST",
  "MYSQL_USER",
  "MYSQL_PASSWORD",
  "MYSQL_DATABASE",
  "MONGODB_URI",
  "JWT_SECRET",
  "GEMINI_API_KEY",
];

const validateEnv = () => {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }

  if (process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters long");
  }

  if (
    process.env.NODE_ENV === "production" &&
    !process.env.FRONTEND_URL
  ) {
    throw new Error("FRONTEND_URL is required in production");
  }
};

module.exports = { validateEnv };
