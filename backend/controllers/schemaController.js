
const { getDatabaseSchemaDetails } = require("../services/schemaService");

const getSchema = async (req, res) => {
  try {
    const schema = await getDatabaseSchemaDetails();

    return res.status(200).json({
      success: true,
      data: schema,
    });
  } catch (error) {
    console.error("Schema retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve database schema",
    });
  }
};

module.exports = { getSchema };
