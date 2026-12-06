const { generateSQL } = require("./geminiService");
const {
  getDatabaseSchema,
  getAllowedTableNames,
} = require("./schemaService");
const { validateSQL } = require("../utils/sqlValidator");
const { executeSQL } = require("./queryExecutionService");
const QueryHistory = require("../models/QueryHistory");
const AppError = require("../utils/AppError");

const MAX_QUESTION_LENGTH = 500;

const saveHistory = async (payload) => {
  try {
    await QueryHistory.create(payload);
  } catch (error) {
    // History is useful, but a logging failure should never break the query.
    console.error("Failed to save query history:", error.message);
  }
};

const defaultDependencies = {
  generateSQL,
  getDatabaseSchema,
  getAllowedTableNames,
  validateSQL,
  executeSQL,
  saveHistory,
};

const processQuestion = async (question, userId, overrides = {}) => {
  if (
    !question ||
    typeof question !== "string" ||
    !question.trim()
  ) {
    throw new AppError("Please provide a valid question", 400);
  }

  const cleanQuestion = question.trim();

  if (cleanQuestion.length > MAX_QUESTION_LENGTH) {
    throw new AppError(
      `Question must be ${MAX_QUESTION_LENGTH} characters or less`,
      400
    );
  }

  if (!userId) {
    throw new AppError("User authentication is required", 401);
  }

  const deps = { ...defaultDependencies, ...overrides };
  let generatedSQL = "";
  let validatedSQL = "";

  try {
    // Step 1: Read the schema and the tables the validator may allow.
    const [schema, allowedTables] = await Promise.all([
      deps.getDatabaseSchema(),
      deps.getAllowedTableNames(),
    ]);

    // Step 2: Generate SQL using Gemini.
    generatedSQL = await deps.generateSQL(cleanQuestion, schema);

    // Step 3: Validate generated SQL before it reaches MySQL.
    const validation = deps.validateSQL(generatedSQL, {
      allowedTables,
      database: process.env.MYSQL_DATABASE,
    });

    if (!validation.valid) {
      throw new AppError(
        `Generated SQL was rejected: ${validation.error}`,
        400
      );
    }

    validatedSQL = validation.sql;

    // Step 4: Execute the validated, read-only query.
    const executionResult = await deps.executeSQL(validatedSQL);

    // Step 5: Save successful query metadata in MongoDB.
    await deps.saveHistory({
      user: userId,
      question: cleanQuestion,
      generatedSQL,
      validatedSQL,
      executionTimeMs: executionResult.executionTimeMs,
      rowCount: executionResult.rowCount,
      status: "success",
    });

    // Step 6: Return the complete result.
    return {
      question: cleanQuestion,
      generatedSQL,
      validatedSQL,
      results: executionResult.rows,
      rowCount: executionResult.rowCount,
      executionTimeMs: executionResult.executionTimeMs,
    };
  } catch (error) {
    await deps.saveHistory({
      user: userId,
      question: cleanQuestion,
      generatedSQL,
      validatedSQL,
      status: "failed",
      errorMessage: error.message,
      executionTimeMs: 0,
      rowCount: 0,
    });

    throw error;
  }
};

module.exports = { processQuestion };
