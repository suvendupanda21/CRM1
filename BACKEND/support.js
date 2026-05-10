const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* =======================
   TICKET SCHEMA
======================= */
const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true },
    customer: { type: String, required: true },
    subject: { type: String, required: true },
    description: { type: String, required: true },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Urgent"],
      default: "Medium"
    },

    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open"
    },

    // ✅ ROLE BASED ASSIGNMENT
    assigned_role: { type: String, default: null }
  },
  { timestamps: true }
);

const Ticket =
  mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);

/* =======================
   HEALTH CHECK
======================= */
router.get("/tickets/health", (req, res) => {
  res.json({ status: "✅ Support Tickets working" });
});

/* =======================
   CREATE TICKET
======================= */
router.post("/tickets", async (req, res) => {
  try {
    const {
      ticketNumber,
      customer,
      subject,
      description,
      priority,
      status,
      assignedTo
    } = req.body;

    if (!ticketNumber || !customer || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing"
      });
    }

    const ticket = await Ticket.create({
      ticketNumber,
      customer,
      subject,
      description,
      priority,
      status,
      assigned_role: assignedTo || null
    });

    res.status(201).json({
      success: true,
      message: "Ticket saved successfully",
      data: ticket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/* =======================
   GET ALL TICKETS
======================= */
router.get("/tickets", async (req, res) => {
  try {
    const tickets = await Ticket.find().sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
