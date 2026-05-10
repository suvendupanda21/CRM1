const express = require("express");
const cors = require("cors");

const connectDB = require("./db");

const app = express();

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= DB ================= */
connectDB();

/* ================= SCHEMA ================= */
const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    setting_key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    setting_value: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    }
  },
  { timestamps: true }
);

const Setting = mongoose.model("Setting", settingSchema);

/* ================= UTIL FUNCTIONS ================= */
const sanitizeString = (val) =>
  typeof val === "string" ? val.trim() : val;

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/* ================= TEST ================= */
app.get("/api/test", (req, res) => {
  res.json({ success: true, message: "Settings API working" });
});

/* ================= SAVE / UPDATE SETTINGS ================= */
app.post("/api/settings", async (req, res) => {
  try {
    const { setting_key, setting_value } = req.body;

    if (!setting_key || !setting_value) {
      return res.status(400).json({
        success: false,
        message: "setting_key and setting_value are required"
      });
    }

    if (setting_key === "company_profile") {
      const { company_name, email, phone, address, timezone } = setting_value;

      if (!company_name || !sanitizeString(company_name)) {
        return res.status(400).json({
          success: false,
          message: "Company name is required"
        });
      }

      if (email && !isValidEmail(email)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email format"
        });
      }

      setting_value.company_name = sanitizeString(company_name);
      setting_value.email = sanitizeString(email);
      setting_value.phone = sanitizeString(phone);
      setting_value.address = sanitizeString(address);
      setting_value.timezone = sanitizeString(timezone);
    }

    if (setting_key.startsWith("custom_field_")) {
      const { module, field_name, field_type, is_required } = setting_value;

      if (!module || !field_name || !field_type) {
        return res.status(400).json({
          success: false,
          message: "Module, field name, and field type are required"
        });
      }

      setting_value.module = sanitizeString(module);
      setting_value.field_name = sanitizeString(field_name);
      setting_value.field_type = sanitizeString(field_type);
      setting_value.is_required = Boolean(is_required);
    }

    const setting = await Setting.findOneAndUpdate(
      { setting_key },
      { setting_value },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: "Setting saved successfully",
      data: setting
    });
  } catch (error) {
    console.error("❌ Settings error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

/* ================= GET SETTINGS ================= */
app.get("/api/settings", async (req, res) => {
  const settings = await Setting.find().sort({ updatedAt: -1 });
  res.json(settings);
});

module.exports = app;
