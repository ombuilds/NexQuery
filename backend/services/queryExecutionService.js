
const { pool } = require("../config/mysql");

const executeSQL = async (sql) => {
  const startTime = Date.now();

  try {
    const [rows] = await pool.query({
      sql,
      timeout: 10000,
    });

    const executionTimeMs = Date.now() - startTime;

    return {
      rows,
      rowCount: rows.length,
      executionTimeMs,
    };
  } catch (error) {
    console.error("SQL execution error:", error.message);
    throw new Error("Failed to execute SQL query");
  }
};

module.exports = { executeSQL };
