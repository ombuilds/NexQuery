
const { Parser } = require("node-sql-parser");

const parser = new Parser();

const MAX_ROWS = 100;


const containsDangerousOperation = (ast) => {
  // Reject SELECT INTO OUTFILE, DUMPFILE, or variable destinations
  if (ast.into && ast.into.position !== null) {
    return true;
  }

  // Reject locking reads such as FOR UPDATE
  if (ast.locking_read !== null && ast.locking_read !== undefined) {
    return true;
  }

  return false;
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

    // Parse the SQL query
    const ast = parser.astify(cleanSQL, {
      database: "MySQL",
    });

    

    // Reject multiple statements
    if (Array.isArray(ast)) {
      throw new Error("Multiple SQL statements are not allowed");
    }

    // Allow only SELECT statements
    if (ast.type !== "select") {
      throw new Error("Only SELECT queries are allowed");
    }

    // Reject dangerous SELECT operations
    if (containsDangerousOperation(ast)) {
      throw new Error("Dangerous SQL operation detected");
    }

    // Add an outer limit to cap returned rows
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
