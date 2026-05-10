const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const Signup = require("./Model/Signupp");

// ======================
// USER SCHEMA
// ======================
const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
  otp: String,
  otpExpiry: Date
});

const User = mongoose.model("Login", UserSchema);



// ======================
// EMAIL CONFIG
// ======================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// ======================
// REGISTER
// ======================
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const hashed = await bcrypt.hash(password, 10);
    await User.create({ email, password: hashed });

    res.json({ message: "User created" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ======================
// LOGIN
// // ======================
// router.post("/login", async (req, res) => {
//   console.log("Login request received");
//   try {
//     const { email, password } = req.body;

//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: "Invalid credentials" });

//     const match = await bcrypt.compare(password, user.password);
//     if (!match) return res.status(400).json({ message: "Invalid credentials" });

//     const token = jwt.sign(
//       { id: user._id },
//       process.env.JWT_SECRET,
//       { expiresIn: rememberMe ? "30d" : "1d" }
//     );

//     res.json({ token });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// });
router.post("/login", async (req, res) => {
  console.log("logindata",req.body)
  console.log("signup",Signup)
  console.log("JWT_SECRET:", process.env.JWT_SECRET);

  try {
    const { email, password } = req.body;

    const user = await Signup.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
console.log("token",token);
    res.json({ token });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// ======================
// VERIFY OTP
// ======================
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user || user.otp !== otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    res.json({ message: "OTP verified" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================
// RESET PASSWORD
// ======================
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user || user.otp !== otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ======================
// LOGOUT
// ======================
router.post("/logout", (req, res) => {
  try {
    // Token is typically handled client-side, but we can log the logout action
    console.log("User logged out successfully");
    res.json({ message: "Logout successful" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
