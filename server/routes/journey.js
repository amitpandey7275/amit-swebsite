
const express = require("express");
const mongoose = require("mongoose");
const Story = require("../models/Story");
const { authenticateUser, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticateUser, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { status: "published" };
    const stories = await Story.find(filter).sort({ storyDate: -1 });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch stories" });
  }
});

router.post("/", authenticateUser, adminOnly, async (req, res) => {
  try {
    const { title, content, category, storyDate, status } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const story = await Story.create({
      title: title.trim(),
      content,
      category,
      storyDate: storyDate || new Date(),
      status: status || "draft"
    });

    res.status(201).json(story);
  } catch (error) {
    res.status(500).json({ message: "Could not create story" });
  }
});

router.put("/:id", authenticateUser, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid story ID" });
    }

    const allowed = ["title", "content", "category", "storyDate", "status"];
    const updates = {};

    allowed.forEach(key => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    const story = await Story.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!story) return res.status(404).json({ message: "Story not found" });
    res.json(story);
  } catch (error) {
    res.status(500).json({ message: "Could not update story" });
  }
});

router.delete("/:id", authenticateUser, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid story ID" });
    }

    const story = await Story.findByIdAndDelete(req.params.id);
    if (!story) return res.status(404).json({ message: "Story not found" });

    res.json({ message: "Story deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete story" });
  }
});

module.exports = router;
