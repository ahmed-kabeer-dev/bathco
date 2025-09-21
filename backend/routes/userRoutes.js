// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");

// ✅ GET all users
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error });
  }
});

// ✅ POST add user
router.post("/", async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    const newUser = new User({ firstName, lastName, email, phone, password });
    await newUser.save();

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ message: "Error adding user", error });
  }
});

// ✅ DELETE user by ID
router.delete("/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user", error });
  }
});

// ✅ SEARCH users
router.get("/search", async (req, res) => {
  try {
    const { username, firstName, lastName, phone } = req.query;
    let query = {};

    if (username) query.email = { $regex: username, $options: "i" };
    if (firstName) query.firstName = { $regex: firstName, $options: "i" };
    if (lastName) query.lastName = { $regex: lastName, $options: "i" };
    if (phone) query.phone = { $regex: phone, $options: "i" };

    const users = await User.find(query);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Error searching users", error });
  }
});

module.exports = router;
