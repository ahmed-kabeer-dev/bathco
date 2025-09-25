const express = require("express");
const { registerUser, loginUser, updateProfile } = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// 🔐 Protected route for profile updates
router.put("/update", auth, updateProfile);

module.exports = router;
