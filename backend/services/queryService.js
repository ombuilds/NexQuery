
const { generateSQL } = require("./geminiService");
const { getDatabaseSchema } = require("./schemaService");
const { validateSQL } = require("../utils/sqlValidator");

const processQuestion = async (question) => {
  if (!question || typeof question !== "string" || !question.trim()) {
    throw new Error("Please provide a valid question");
  }

  // Step 1: Get database schema
  const schema = getDatabaseSchema();

  // Step 2: Generate SQL using Gemini
  const generatedSQL = await generateSQL(
    question.trim(),
    schema
  );

  // Step 3: Validate generated SQL
  const validation = validateSQL(generatedSQL);

  if (!validation.valid) {
    throw new Error(`Generated SQL was rejected: ${validation.error}`);
  }

  // Step 4: Return validated SQL
  return {
    question: question.trim(),
    generatedSQL,
    validatedSQL: validation.sql,
  };
};

module.exports = { processQuestion };
