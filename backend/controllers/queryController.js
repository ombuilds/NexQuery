const QueryHistory = require("../models/QueryHistory");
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

    const result = await processQuestion(question, req.user);

    return res.status(200).json({
      success: true,
      message: "Query generated and executed successfully",
      data: result,
    });

  } catch (error) {
    console.error("Query generation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Query processing failed",
      error: error.message,
    });
  }
};



const getQueryHistory = async (req, res) => {
  try {
    // Step 1: Get page and limit from query parameters
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    // Step 2: Calculate records to skip
    const skip = (page - 1) * limit;

    // Step 3: Fetch user's query history
    const history = await QueryHistory.find({
      user: req.user,
    })
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select("-__v");

    // Step 4: Count total queries belonging to user
    const totalQueries = await QueryHistory.countDocuments({
      user: req.user,
    });

    // Step 5: Calculate total pages
    const totalPages = Math.ceil(totalQueries / limit);

    // Step 6: Send response
    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        limit,
        totalQueries,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      data: history,
    });

  } catch (error) {
    console.error("History retrieval error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve query history",
    });
  }
};



module.exports = {
  generateQuery,
  getQueryHistory,
};
