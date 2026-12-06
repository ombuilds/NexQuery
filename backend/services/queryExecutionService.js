const { pool } = require("../config/mysql");
const AppError = require("../utils/AppError");

const executeSQL = async (sql) => {
  const startTime = Date.now();

  try {
    const [rows] = await pool.query({
      sql,
      timeout: 10000,
    });

    const executionTimeMs = Date.now() - startTime;
    const resultRows = Array.isArray(rows) ? rows : [];

    return {
      rows: resultRows,
      rowCount: resultRows.length,
      executionTimeMs,
    };
  } catch (error) {
    console.error("SQL execution error:", error.code || error.message);

    throw new AppError(
      "The query could not be executed. Please try rephrasing your question.",
      500
    );
  }
};

module.exports = { executeSQL };
