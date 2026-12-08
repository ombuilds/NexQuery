require("dotenv").config({ quiet: true });

const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { getMysqlSslConfig } = require("../config/mysqlSsl");

const databaseDir = path.join(__dirname, "..", "..", "database");

const runSqlFile = async (connection, fileName) => {
  const filePath = path.join(databaseDir, fileName);
  const sql = fs.readFileSync(filePath, "utf8");

  await connection.query(sql);
  console.log(`Imported ${fileName}`);
};

const importDatabase = async () => {
  const required = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_PASSWORD"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }

  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT) || 3306,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    ssl: getMysqlSslConfig(),
    multipleStatements: true,
  });

  try {
    await runSqlFile(connection, "schema.sql");
    await runSqlFile(connection, "seed.sql");
    console.log("Database import complete.");
  } finally {
    await connection.end();
  }
};

importDatabase().catch((error) => {
  console.error("Database import failed:", error.message);
  process.exit(1);
});
