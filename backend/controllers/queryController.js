const mongoose = require("mongoose");
const QueryHistory = require("../models/QueryHistory");
const { processQuestion } = require("../services/queryService");

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const generateQuery = async (req, res, next) => {
  try {
    const { question } = req.validated?.body || req.body;

    const result = await processQuestion(question, req.user);

    return res.status(200).json({
      success: true,
      message: "Query generated and executed successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

const getQueryHistory = async (req, res, next) => {
  try {
    const { page, limit, search } = req.validated?.query || req.query;
    const skip = (page - 1) * limit;

    const filter = { user: req.user };

    if (search) {
      const safeSearch = escapeRegex(search);

      filter.$or = [
        { question: { $regex: safeSearch, $options: "i" } },
        { generatedSQL: { $regex: safeSearch, $options: "i" } },
      ];
    }

    const history = await QueryHistory.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .select("-__v");

    const totalQueries = await QueryHistory.countDocuments(filter);
    const totalPages = Math.ceil(totalQueries / limit);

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
    return next(error);
  }
};

const getQueryById = async (req, res, next) => {
  try {
    const { id } = req.validated?.params || req.params;

    const query = await QueryHistory.findOne({
      _id: id,
      user: req.user,
    }).select("-__v");

    if (!query) {
      return res.status(404).json({
        success: false,
        message: "Query history item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: query,
    });
  } catch (error) {
    return next(error);
  }
};

const deleteQueryById = async (req, res, next) => {
  try {
    const { id } = req.validated?.params || req.params;

    const query = await QueryHistory.findOneAndDelete({
      _id: id,
      user: req.user,
    });

    if (!query) {
      return res.status(404).json({
        success: false,
        message: "Query history item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Query deleted from history",
    });
  } catch (error) {
    return next(error);
  }
};

const getQueryStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user);

    const summaryResult = await QueryHistory.aggregate([
      { $match: { user: userObjectId } },
      {
        $group: {
          _id: null,
          totalQueries: { $sum: 1 },
          successCount: {
            $sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] },
          },
          failedCount: {
            $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] },
          },
          avgExecutionTimeMs: { $avg: "$executionTimeMs" },
          totalRows: { $sum: "$rowCount" },
        },
      },
    ]);

    const summary = summaryResult[0] || {};
    const totalQueries = summary.totalQueries || 0;
    const successCount = summary.successCount || 0;

    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - 6);

    const dailyResult = await QueryHistory.aggregate([
      {
        $match: {
          user: userObjectId,
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailyCounts = new Map(
      dailyResult.map((item) => [item._id, item.count])
    );

    const queriesLast7Days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(startDate);
      date.setUTCDate(startDate.getUTCDate() + index);
      const key = date.toISOString().slice(0, 10);

      return {
        date: key,
        count: dailyCounts.get(key) || 0,
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        totalQueries,
        successCount,
        failedCount: summary.failedCount || 0,
        successRate:
          totalQueries > 0
            ? Math.round((successCount / totalQueries) * 100)
            : 0,
        avgExecutionTimeMs: Math.round(
          summary.avgExecutionTimeMs || 0
        ),
        totalRows: summary.totalRows || 0,
        queriesLast7Days,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  generateQuery,
  getQueryHistory,
  getQueryById,
  deleteQueryById,
  getQueryStats,
};
