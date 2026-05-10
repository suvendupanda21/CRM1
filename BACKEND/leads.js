const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* ======================
   LEAD SCHEMA
====================== */
const leadSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true },
    last_name: String,
    email: String,
    phone: String,
    company: String,
    source: String,
    status: String,
    lead_score: Number,

    // ✅ STORE ROLE NAME
    assigned_role: { type: String, default: null },

    notes: String
  },
  { timestamps: true }
);

const Lead = mongoose.models.Lead || mongoose.model("Lead", leadSchema);

/* ======================
   HEALTH CHECK
====================== */
router.get("/leads/health", (req, res) => {
  res.json({ status: "✅ Leads module working" });
});

/* ======================
   CREATE LEAD
====================== */
router.post("/leads", async (req, res) => {
  try {
    const { first_name, assigned_to } = req.body;

    if (!first_name) {
      return res.status(400).json({ message: "First name is required" });
    }

    const lead = await Lead.create({
      ...req.body,
      assigned_role: assigned_to || null // ✅ FIXED MAPPING
    });

    res.status(201).json({
      success: true,
      message: "Lead saved successfully",
      data: lead
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

/* ======================
   GET ALL LEADS
====================== */
router.get("/leads", async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
