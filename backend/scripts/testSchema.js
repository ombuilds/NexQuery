require("dotenv").config({ quiet: true });

const { getDatabaseSchema } = require("../services/schemaService");
const { connectMySQL } = require("../config/mysql");

const testSchema = async () => {
  try {
    await connectMySQL();

    const schema = await getDatabaseSchema();

    console.log("\nDYNAMIC DATABASE SCHEMA:\n");
    console.log(schema);

    process.exit(0);
  } catch (error) {
    console.error("Schema discovery failed:", error.message);
    process.exit(1);
  }
};

testSchema();
