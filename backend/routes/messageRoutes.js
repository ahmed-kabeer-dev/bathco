// backend/routes/messageRoutes.js
const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// -------- PUBLIC: create message (Contact form) --------
router.post("/", async (req, res) => {
  try {
    const { fullName, email, phone, message } = req.body;
    if (!fullName || !email || !message) {
      return res.status(400).json({ message: "Full name, email and message are required." });
    }

    const newMsg = new Message({ fullName, email, phone, message });
    const saved = await newMsg.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("❌ Save message failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- ADMIN: list messages with search --------
router.get("/admin", async (req, res) => {
  try {
    const { q } = req.query;
    const filter = {};
    if (q) {
      filter.$or = [
        { fullName: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { phone: { $regex: q, $options: "i" } },
      ];
    }
    const messages = await Message.find(filter).sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    console.error("❌ Fetch messages failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- ADMIN: get single message by id (for view) --------
router.get("/admin/:id", async (req, res) => {
  try {
    const msg = await Message.findById(req.params.id);
    if (!msg) return res.status(404).json({ message: "Message not found" });
    res.json(msg);
  } catch (err) {
    console.error("❌ Fetch message failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- ADMIN: update status only --------
router.put("/admin/:id", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "In Progress", "Resolved"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const updated = await Message.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Message not found" });
    res.json(updated);
  } catch (err) {
    console.error("❌ Update message status failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// -------- ADMIN: delete message --------
router.delete("/admin/:id", async (req, res) => {
  try {
    const deleted = await Message.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Message not found" });
    res.json({ message: "Message deleted", id: req.params.id });
  } catch (err) {
    console.error("❌ Delete message failed:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
