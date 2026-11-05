
const { Parser } = require("node-sql-parser");

const parser = new Parser();

const MAX_ROWS = 100;

const ALLOWED_TABLES = new Set([
  "customers",
  "categories",
  "products",
  "orders",
  "order_items",
]);

// Inspect every table reference in the SQL AST
const inspectSQL = (node, tables = []) => {
  if (!node || typeof node !== "object") {
    return tables;
  }

  if (Array.isArray(node)) {
    node.forEach((item) => inspectSQL(item, tables));
    return tables;
  }

  // Identify actual table-reference nodes
  if (
    Object.prototype.hasOwnProperty.call(node, "db") &&
    Object.prototype.hasOwnProperty.call(node, "table") &&
    typeof node.table === "string"
  ) {
    tables.push({
      table: node.table.toLowerCase(),
      database: node.db,
    });
  }

  // Inspect nested SELECT statements too
  if (node.type === "select") {
    if (node.into && node.into.position !== null) {
      throw new Error("SELECT INTO operations are not allowed");
    }

    if (node.locking_read !== null && node.locking_read !== undefined) {
      throw new Error("Locking reads are not allowed");
    }

    // Keep initial version simple: reject CTEs
    if (node.with) {
      throw new Error("CTEs are not allowed");
    }
  }

  Object.values(node).forEach((value) => inspectSQL(value, tables));

  return tables;
};

const validateSQL = (sql) => {
  try {
    if (!sql || typeof sql !== "string") {
      throw new Error("SQL query is required");
    }

    const cleanSQL = sql.trim().replace(/;+\s*$/, "");

    if (!cleanSQL) {
      throw new Error("SQL query cannot be empty");
    }

    const ast = parser.astify(cleanSQL, {
      database: "MySQL",
    });

    // Reject multiple statements
    if (Array.isArray(ast)) {
      throw new Error("Multiple SQL statements are not allowed");
    }

    // Allow only SELECT
    if (ast.type !== "select") {
      throw new Error("Only SELECT queries are allowed");
    }

    // Inspect all table references
    const tables = inspectSQL(ast);

    if (tables.length === 0) {
      throw new Error("Query must reference an allowed table");
    }

    for (const reference of tables) {
      if (!ALLOWED_TABLES.has(reference.table)) {
        throw new Error(
          `Access to table '${reference.table}' is not allowed`
        );
      }

      if (
        reference.database &&
        reference.database.toLowerCase() !== "querycraft_demo"
      ) {
        throw new Error("Access to other databases is not allowed");
      }
    }

    // Enforce an outer result limit
    const safeSQL = `
      SELECT *
      FROM (${cleanSQL}) AS querycraft_result
      LIMIT ${MAX_ROWS}
    `;

    return {
      valid: true,
      sql: safeSQL.trim(),
    };
  } catch (error) {
    return {
      valid: false,
      error: error.message,
    };
  }
};

module.exports = { validateSQL };
