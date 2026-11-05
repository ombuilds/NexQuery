
const { generateSQL } = require("./geminiService");
const { getDatabaseSchema } = require("./schemaService");
const { validateSQL } = require("../utils/sqlValidator");
const { executeSQL } = require("./queryExecutionService");

const processQuestion = async (question) => {
  if (
    !question ||
    typeof question !== "string" ||
    !question.trim()
  ) {
    throw new Error("Please provide a valid question");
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

  // Step 5: Return complete result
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
