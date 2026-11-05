
require("dotenv").config();

const { generateSQL } = require("./services/geminiService");
const { getDatabaseSchema } = require("./services/schemaService");

const testGemini = async () => {
  try {
    const question = "	Show all customers from Mumbai";

    console.log("User question:", question);
    console.log("\nGenerating SQL using Gemini...\n");

    const sql = await generateSQL(
      question,
      getDatabaseSchema()
    );

    console.log("Generated SQL:");
    console.log(sql);

  } catch (error) {
    console.error("Test failed:", error.message);
  }
};

testGemini();
