require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const bcrypt = require("bcryptjs");
const cors = require("cors");
const router = express.Router();


// the main app and database connection are handled by server.js
// we only build a router here and export it.  mongoose.connect is
// called once in server.js via connectDB().

// (router already created above)

// ================== SCHEMA ==================
const userSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
  otp: String,
  otpExpires: Date,
  otpLastSent: Date
});

const User = mongoose.model("User", userSchema);

// ================== EMAIL ==================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS // 🔑 APP PASSWORD
  }
});

// ================== FORGOT PASSWORD ==================
// NOTE: when this module is mounted with `app.use('/api', ...)` in
// server.js the full path becomes `/api/forgot-password`.
router.post("/forgot-password", async (req, res) => {
  console.log("request come here backend",req.body.email);
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email not registered" });
    }

    // ⏱️ RATE LIMIT: 60 seconds
    if (user.otpLastSent && Date.now() - user.otpLastSent < 60 * 1000) {
      return res.status(429).json({
        message: "Please wait before requesting another OTP"
      });
    }

    // 🔐 Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000;
    user.otpLastSent = Date.now();
    await user.save();

    // 📧 Send Email
    await transporter.sendMail({
      from: `"PCCRM Support" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Password Reset OTP",
      html: `
        <div style="font-family:Arial">
          <h2>Password Reset</h2>
          <p>Your OTP is:</p>
          <h1 style="color:#ff8c32">${otp}</h1>
          <p>Valid for 10 minutes</p>
        </div>
      `
    });

    res.json({ message: "OTP sent to email" });

  } catch (err) {
    console.error("🔥 Forgot Password Error:", err);
    res.status(500).json({ message: err.message });
  }
});

// other routes follow; export happens at end of file

// ================== VERIFY OTP ==================
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (
      !user ||
      user.otp !== otp ||
      user.otpExpires < Date.now()
    ) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    res.json({ message: "OTP verified" });

  } catch (err) {
    console.error("🔥 Verify OTP Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ================== RESET PASSWORD ==================
router.post("/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({ message: "Password required" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await User.findOneAndUpdate(
      { email },
      {
        password: hashed,
        otp: null,
        otpExpires: null,
        otpLastSent: null
      }
    );

    res.json({ message: "Password reset successful" });

  } catch (err) {
    console.error("🔥 Reset Password Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// export router so it can be plugged into the main express app
module.exports = router;
