const { rateLimit } = require("express-rate-limit");

const isProduction = process.env.NODE_ENV === "production";
const tooMany = { message: "Too many attempts. Please wait a few minutes and try again." };

const base = { standardHeaders: "draft-7", legacyHeaders: false, message: tooMany };

const apiLimiter = rateLimit({ ...base, windowMs: 15 * 60 * 1000, limit: 600 });

const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 10 : 100,
  skipSuccessfulRequests: true,
});

const signupLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: isProduction ? 5 : 100,
});

module.exports = { apiLimiter, loginLimiter, signupLimiter };