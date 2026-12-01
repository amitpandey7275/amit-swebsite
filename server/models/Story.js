
const mongoose = require("mongoose");

const storySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },

  content: {
    type: String,
    required: true
  },

  category: {
    type: String,
    default: "Life Journey"
  },

  storyDate: {
    type: Date,
    default: Date.now
  },

  status: {
    type: String,
    enum: ["draft", "published"],
    default: "draft"
  }

}, { timestamps: true });

module.exports = mongoose.model("Story", storySchema);
