const express = require("express");
const router = express.Router();

// MUST point to the correct file name exactly
const {
  sendOtp,
  verifyOtp,
  register,
  login,
} = require("../controllers/authController.js");

// OTP routes
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

// Email/password routes
router.post("/register", register);
router.post("/login", login);

module.exports = router;
