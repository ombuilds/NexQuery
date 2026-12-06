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
      default: "",
    },

    validatedSQL: {
      type: String,
      default: "",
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

    errorMessage: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

queryHistorySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("QueryHistory", queryHistorySchema);
