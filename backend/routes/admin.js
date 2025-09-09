// routes/admin.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Get all users
router.get("/users", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// Add user
router.post("/users", async (req, res) => {
  const { firstName, lastName, email, phone, password, role } = req.body;

  try {
    const newUser = new User({ firstName, lastName, email, phone, password, role });
    await newUser.save();
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: "Failed to create user" });
  }
});


// Search users
router.get("/users/search", async (req, res) => {
  const { username, firstName, lastName, phone } = req.query;
  const query = {};

  if (username) query.email = { $regex: username, $options: "i" };
  if (firstName) query.firstName = { $regex: firstName, $options: "i" };
  if (lastName) query.lastName = { $regex: lastName, $options: "i" };
  if (phone) query.phone = { $regex: phone, $options: "i" };

  const users = await User.find(query);
  res.json(users);
});

// Delete user
router.delete("/users/:id", async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
});

module.exports = router;
