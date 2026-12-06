const { Parser } = require("node-sql-parser");

const parser = new Parser();

const DEFAULT_ALLOWED_TABLES = [
  "customers",
  "categories",
  "products",
  "orders",
  "order_items",
];

// Functions that can be used to slow down the server, read files, or
// interfere with database locks. Generated queries should never need them.
const DENIED_FUNCTIONS = new Set([
  "sleep",
  "benchmark",
  "load_file",
  "get_lock",
  "release_lock",
  "master_pos_wait",
  "updatexml",
  "extractvalue",
]);

const getFunctionName = (nameNode) => {
  if (!nameNode) {
    return null;
  }

  if (typeof nameNode === "string") {
    return nameNode;
  }

  if (Array.isArray(nameNode.name)) {
    return nameNode.name
      .map((part) => part?.value)
      .filter(Boolean)
      .join(".");
  }

  if (typeof nameNode.value === "string") {
    return nameNode.value;
  }

  return null;
};

// Inspect every table reference and function call in the SQL AST.
const inspectSQL = (node, tables = []) => {
  if (!node || typeof node !== "object") {
    return tables;
  }

  if (Array.isArray(node)) {
    node.forEach((item) => inspectSQL(item, tables));
    return tables;
  }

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

  if (node.type === "function") {
    const functionName = getFunctionName(node.name);

    if (
      functionName &&
      DENIED_FUNCTIONS.has(functionName.toLowerCase())
    ) {
      throw new Error(`Function '${functionName}' is not allowed`);
    }
  }

  if (node.type === "select") {
    if (node.into && node.into.position !== null) {
      throw new Error("SELECT INTO operations are not allowed");
    }

    if (node.locking_read !== null && node.locking_read !== undefined) {
      throw new Error("Locking reads are not allowed");
    }

    if (node.with) {
      throw new Error("CTEs are not allowed");
    }
  }

  Object.values(node).forEach((value) => inspectSQL(value, tables));

  return tables;
};

const validateSQL = (sql, options = {}) => {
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

    if (Array.isArray(ast)) {
      throw new Error("Multiple SQL statements are not allowed");
    }

    if (ast.type !== "select") {
      throw new Error("Only SELECT queries are allowed");
    }

    const tables = inspectSQL(ast);

    if (tables.length === 0) {
      throw new Error("Query must reference an allowed table");
    }

    const allowedTables = new Set(
      (options.allowedTables && options.allowedTables.length
        ? options.allowedTables
        : DEFAULT_ALLOWED_TABLES
      ).map((table) => table.toLowerCase())
    );

    const allowedDatabase = (
      options.database ||
      process.env.MYSQL_DATABASE ||
      "querycraft_demo"
    ).toLowerCase();

    for (const reference of tables) {
      if (!allowedTables.has(reference.table)) {
        throw new Error(
          `Access to table '${reference.table}' is not allowed`
        );
      }

      if (
        reference.database &&
        reference.database.toLowerCase() !== allowedDatabase
      ) {
        throw new Error("Access to other databases is not allowed");
      }
    }

    const maxRows =
      Number(options.maxRows || process.env.MAX_RESULT_ROWS) || 100;

    const maxExecutionTimeMs = Number(
      options.maxExecutionTimeMs || 10000
    );

    // Wrap the validated query so a generated query can never return an
    // unbounded result set. MySQL also stops long-running SELECTs.
    const safeSQL = `
      SELECT /*+ MAX_EXECUTION_TIME(${maxExecutionTimeMs}) */ *
      FROM (${cleanSQL}) AS querycraft_result
      LIMIT ${maxRows}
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

module.exports = {
  validateSQL,
  DEFAULT_ALLOWED_TABLES,
  DENIED_FUNCTIONS,
};
