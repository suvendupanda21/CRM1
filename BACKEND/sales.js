const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* ======================
   DEAL SCHEMA
====================== */
const DealSchema = new mongoose.Schema(
  {
    dealName: { type: String, required: true },
    customer: { type: String, required: true },
    stage: { type: String, default: "Prospecting" },
    value: Number,

    // ✅ STORE ROLE NAME
    assigned_role: { type: String, default: null },

    notes: String
  },
  { timestamps: true }
);

const Deal = mongoose.models.Deal || mongoose.model("Deal", DealSchema);

/* ======================
   HEALTH CHECK
====================== */
router.get("/deals/health", (req, res) => {
  res.json({ status: "✅ Deals module working" });
});

/* ======================
   CREATE DEAL
====================== */
router.post("/deals", async (req, res) => {
  try {
    const { dealName, customer, assignedTo } = req.body;

    if (!dealName || !customer) {
      return res
        .status(400)
        .json({ message: "Deal Name and Customer are required" });
    }

    const deal = await Deal.create({
      ...req.body,
      assigned_role: assignedTo || null // ✅ MAP CORRECTLY
    });

    res.status(201).json({
      success: true,
      message: "Deal saved successfully",
      data: deal
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

/* ======================
   GET ALL DEALS
====================== */
router.get("/deals", async (req, res) => {
  try {
    const deals = await Deal.find().sort({ createdAt: -1 });
    res.json(deals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
