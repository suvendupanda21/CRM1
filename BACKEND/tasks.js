const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* ======================
   TASK SCHEMA
====================== */
const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,

    // ✅ STORE ROLE NAME (NOT USER)
    assigned_role: { type: String, default: null },

    related_type: String,
    related_id: String,

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    due_date: Date,

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending"
    }
  },
  { timestamps: true }
);

const Task = mongoose.models.Task || mongoose.model("Task", taskSchema);

/* ======================
   HEALTH CHECK
====================== */
router.get("/tasks/health", (req, res) => {
  res.json({ status: "✅ Tasks module working" });
});

/* ======================
   CREATE TASK
====================== */
router.post("/tasks", async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      related_type,
      related_id,
      priority,
      due_date,
      status
    } = req.body;

    if (!title || title.trim() === "") {
      return res.status(400).json({ message: "Title is required" });
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      assigned_role: assignedTo || null, // ✅ FIX
      related_type,
      related_id,
      priority,
      due_date,
      status
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task
    });
  } catch (error) {
    console.error("❌ Task Save Error:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/* ======================
   GET ALL TASKS
====================== */
router.get("/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
