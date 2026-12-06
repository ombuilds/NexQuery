const { getDatabaseSchemaDetails } = require("../services/schemaService");

const getSchema = async (req, res, next) => {
  try {
    const schema = await getDatabaseSchemaDetails();

    return res.status(200).json({
      success: true,
      data: schema,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getSchema };
