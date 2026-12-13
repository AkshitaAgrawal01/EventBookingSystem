const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const handleError = require("../utils/handleError");
const { validateSignup, validateLogin } = require("../utils/validators");
const { setAuthCookie, clearAuthCookie } = require("../utils/cookie");

const signToken = (user) =>
  jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const signup = async (req, res) => {
  try {
    const { error, data } = validateSignup(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { name, email, password } = data;
    const role = req.body.role === "organizer" ? "organizer" : "user";

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role });

    setAuthCookie(res, signToken(user));
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    handleError(res, err);
  }
};

const login = async (req, res) => {
  try {
    const { error, data } = validateLogin(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { email, password } = data;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    setAuthCookie(res, signToken(user));
    res.status(200).json({ user: publicUser(user) });
  } catch (err) {
    handleError(res, err);
  }
};

const logout = (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ message: "Logged out successfully" });
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user: publicUser(user) });
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { signup, login, logout, getMe };