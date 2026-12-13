const express = require("express");
const router = express.Router();
const { signup, login, logout, getMe } = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const { loginLimiter, signupLimiter } = require("../middleware/rateLimiters");

router.get("/me", protect, getMe);
router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);

module.exports = router;