const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

router.put("/me", authMiddleware, async (req, res) => {
  const { name, bio = "", avatarUrl = "" } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.length > 100 || typeof bio !== "string" || bio.length > 200 || typeof avatarUrl !== "string" || (avatarUrl && !/^https?:\/\//i.test(avatarUrl))) {
    return res.status(400).json({ message: "Invalid profile details." });
  }
  const user = await User.findByIdAndUpdate(req.userId, { name: name.trim(), bio, avatarUrl }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json({ user });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "User not found." });
  const user = await User.findById(req.params.id).select("name avatarUrl bio createdAt").lean();
  if (!user) return res.status(404).json({ message: "User not found." });
  user.posts = await Post.find({ author: user._id, status: "published" }).sort({ createdAt: -1 }).populate("author", "name avatarUrl bio");
  res.json({ user });
});
module.exports = router;
