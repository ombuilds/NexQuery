const mongoose = require("mongoose");

const queryHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    question: {
      type: String,
      required: true,
      trim: true,
    },

    generatedSQL: {
      type: String,
      required: true,
    },

    executionTimeMs: {
      type: Number,
      default: 0,
    },

    rowCount: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["success", "failed"],
      default: "success",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("QueryHistory", queryHistorySchema);