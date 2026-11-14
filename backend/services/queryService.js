
const { generateSQL } = require("./geminiService");
const { getDatabaseSchema } = require("./schemaService");
const { validateSQL } = require("../utils/sqlValidator");
const { executeSQL } = require("./queryExecutionService");

const QueryHistory = require("../models/QueryHistory");

const processQuestion = async (question, userId) => {
  if (
    !question ||
    typeof question !== "string" ||
    !question.trim()
  ) {
    throw new Error("Please provide a valid question");
  }

  if (!userId) {
    throw new Error("User authentication is required");
  }

  // Step 1: Get database schema
  const schema = await getDatabaseSchema();

  // Step 2: Generate SQL using Gemini
  const generatedSQL = await generateSQL(
    question.trim(),
    schema
  );

  console.log("Gemini generated SQL:");
  console.log(generatedSQL);

  // Step 3: Validate generated SQL
  const validation = validateSQL(generatedSQL);

  if (!validation.valid) {
    throw new Error(
      `Generated SQL was rejected: ${validation.error}`
    );
  }

  // Step 4: Execute validated SQL against MySQL
  const executionResult = await executeSQL(validation.sql);

  // Step 5: Save successful query in MongoDB
  await QueryHistory.create({
    user: userId,
    question: question.trim(),
    generatedSQL,
    executionTimeMs: executionResult.executionTimeMs,
    rowCount: executionResult.rowCount,
    status: "success",
  });

  // Step 6: Return complete result
  return {
    question: question.trim(),
    generatedSQL,
    validatedSQL: validation.sql,
    results: executionResult.rows,
    rowCount: executionResult.rowCount,
    executionTimeMs: executionResult.executionTimeMs,
  };
};

module.exports = { processQuestion };
