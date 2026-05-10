const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

/* ROLE SCHEMA */
const roleSchema = new mongoose.Schema({
  role_name: { type: String, required: true, unique: true, trim: true },
  description: String,
  permissions: [String],
  created_at: { type: Date, default: Date.now }
});

const Role = mongoose.models.Role || mongoose.model("Role", roleSchema);

/* CREATE ROLE */
// POST /api/roles
router.post("/roles", async (req, res) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json({ success: true, role });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* GET ROLES */
// GET /api/roles
router.get("/roles", async (req, res) => {
  const roles = await Role.find().select("role_name -_id");
  res.json(roles);
});

module.exports = router;
