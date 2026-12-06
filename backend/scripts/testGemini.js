require("dotenv").config({ quiet: true });

const { generateSQL } = require("../services/geminiService");
const { getDatabaseSchema } = require("../services/schemaService");
const { connectMySQL } = require("../config/mysql");

const testGemini = async () => {
  try {
    await connectMySQL();

    const question = "Show all customers from Mumbai";
    const schema = await getDatabaseSchema();

    console.log("User question:", question);
    console.log("\nGenerating SQL using Gemini...\n");

    const sql = await generateSQL(question, schema);

    console.log("Generated SQL:");
    console.log(sql);

    process.exit(0);
  } catch (error) {
    console.error("Test failed:", error.message);
    process.exit(1);
  }
};

testGemini();
