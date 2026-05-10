const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* ================= COMMUNICATION SCHEMA ================= */
const communicationSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // Call, Email, WhatsApp, etc
    related_type: String,                   // Lead, Customer, Deal
    related_id: String,
    subject: String,
    message: { type: String, required: true },
    created_by: String
  },
  { timestamps: true }
);

const Communication =
  mongoose.models.Communication ||
  mongoose.model("Communication", communicationSchema);

/* ================= CREATE COMMUNICATION ================= */
// POST /api/communications
router.post("/communications", async (req, res) => {
  try {
    const communication = await Communication.create(req.body);

    res.status(201).json({
      success: true,
      message: "Communication saved",
      data: communication
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message
    });
  }
});

module.exports = router;
