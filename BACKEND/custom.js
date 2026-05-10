const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const CustomFieldSchema = new mongoose.Schema(
  {
    module: String,
    field_name: String,
    field_type: String,
    is_required: Boolean
  },
  { timestamps: true }
);

const CustomField = mongoose.model("CustomField", CustomFieldSchema);

router.post("/custom-fields", async (req, res) => {
  try {
    const field = await CustomField.create(req.body);
    res.status(201).json(field);
  } catch (err) {
    res.status(500).json({ message: "Failed to save custom field" });
  }
});

module.exports = router;
