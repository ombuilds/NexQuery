
const { processQuestion } = require("../services/queryService");

const generateQuery = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid question",
      });
    }

    const result = await processQuestion(question);

    return res.status(200).json({
      success: true,
      message: "SQL generated and validated successfully",
      data: result,
    });

  } catch (error) {
    console.error("Query generation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate SQL query",
      error: error.message,
    });
  }
};

module.exports = { generateQuery };
