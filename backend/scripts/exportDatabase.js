require("dotenv").config({ quiet: true });

const fs = require("fs");
const path = require("path");
const { pool } = require("../config/mysql");

const TABLE_ORDER = [
  "categories",
  "customers",
  "products",
  "orders",
  "order_items",
];

const outputDir = path.join(__dirname, "..", "..", "database");

const escapeValue = (value) => {
  if (value === null || value === undefined) {
    return "NULL";
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "bigint") {
    return String(value);
  }

  if (value instanceof Date) {
    return `'${value.toISOString().slice(0, 19).replace("T", " ")}'`;
  }

  if (Buffer.isBuffer(value)) {
    return `0x${value.toString("hex")}`;
  }

  const text = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\r/g, "\\r")
    .replace(/\n/g, "\\n");

  return `'${text}'`;
};

const exportDatabase = async () => {
  const database = process.env.MYSQL_DATABASE;

  if (!database) {
    throw new Error("MYSQL_DATABASE is not set");
  }

  const schemaLines = [
    "-- NexQuery demo database schema",
    "-- Generated from the live MySQL demo database.",
    "",
    `CREATE DATABASE IF NOT EXISTS \`${database}\``,
    "  CHARACTER SET utf8mb4",
    "  COLLATE utf8mb4_unicode_ci;",
    "",
    `USE \`${database}\`;`,
    "",
    "SET FOREIGN_KEY_CHECKS = 0;",
    "",
  ];

  const createStatements = [];

  for (const table of TABLE_ORDER) {
    const [rows] = await pool.query(`SHOW CREATE TABLE \`${table}\``);

    if (!rows.length) {
      continue;
    }

    const createSQL = Object.values(rows[0])[1]
      .replace(/\s+AUTO_INCREMENT=\d+/, "")
      .replace(/\\n/g, "\n");

    createStatements.push(createSQL);
  }

  for (const table of [...TABLE_ORDER].reverse()) {
    schemaLines.push(`DROP TABLE IF EXISTS \`${table}\`;`);
  }

  schemaLines.push("");

  for (const statement of createStatements) {
    schemaLines.push(`${statement};`, "");
  }

  schemaLines.push("SET FOREIGN_KEY_CHECKS = 1;", "");

  const seedLines = [
    "-- NexQuery demo data",
    "-- Generated from the live MySQL demo database.",
    "",
    `USE \`${database}\`;`,
    "",
    "SET FOREIGN_KEY_CHECKS = 0;",
    "",
  ];

  for (const table of TABLE_ORDER) {
    const [rows] = await pool.query(`SELECT * FROM \`${table}\``);

    if (rows.length === 0) {
      seedLines.push(`-- ${table}: no rows`, "");
      continue;
    }

    const columns = Object.keys(rows[0]);

    seedLines.push(
      `-- ${table}: ${rows.length} rows`,
      `INSERT INTO \`${table}\` (${columns
        .map((column) => `\`${column}\``)
        .join(", ")}) VALUES`
    );

    const values = rows.map(
      (row) =>
        `  (${columns
          .map((column) => escapeValue(row[column]))
          .join(", ")})`
    );

    seedLines.push(`${values.join(",\n")};`, "");
  }

  seedLines.push("SET FOREIGN_KEY_CHECKS = 1;", "");

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(
    path.join(outputDir, "schema.sql"),
    schemaLines.join("\n"),
    "utf8"
  );
  fs.writeFileSync(
    path.join(outputDir, "seed.sql"),
    seedLines.join("\n"),
    "utf8"
  );

  console.log(`Wrote schema and seed SQL to ${outputDir}`);
};

exportDatabase()
  .then(() => pool.end())
  .catch(async (error) => {
    console.error("Database export failed:", error.message);
    await pool.end();
    process.exit(1);
  });
