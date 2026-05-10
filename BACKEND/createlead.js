const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// ===================== CONFIG =====================
const app = express();
const PORT = 5000;
const MONGO_URI = "mongodb://127.0.0.1:27017/pccrm";

// ===================== MIDDLEWARE =====================
app.use(cors());
app.use(express.json());

// ===================== MONGODB =====================
connectDB();
// ===================== LEAD SCHEMA =====================
const LeadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    companyName: String,
    email: String,
    phone: String,
    designation: String,
    department: String,
    note: String,
    country: String,
    dob: Date,
    gender: String,
  },
  { timestamps: true }
);

const Lead = mongoose.model("Lead", LeadSchema);

// ===================== ROUTES =====================

// CREATE LEAD
app.post("/api/leads", async (req, res) => {
  try {
    const lead = await Lead.create(req.body);
    res.status(201).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// GET ALL LEADS
app.get("/api/leads", async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ===================== START SERVER =====================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
