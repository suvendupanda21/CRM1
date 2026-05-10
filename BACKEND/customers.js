const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* ======================
   CUSTOMER SCHEMA
====================== */
const customerSchema = new mongoose.Schema(
  {
    customer_name: { type: String, required: true },
    email: String,
    phone: String,
    company: String,
    address: String,
    city: String,
    state: String,
    country: String,
    industry: String,

    // ✅ STORE ROLE NAME (same as Leads)
    assigned_role: { type: String, default: null }
  },
  { timestamps: true }
);

const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);

/* ======================
   HEALTH CHECK
====================== */
router.get("/customers/health", (req, res) => {
  res.json({ status: "✅ Customers module working" });
});

/* ======================
   ADD CUSTOMER
   POST /api/customers
====================== */
router.post("/customers", async (req, res) => {
  try {
    const { customer_name, assigned_to } = req.body;

    if (!customer_name) {
      return res.status(400).json({ message: "Customer name is required" });
    }

    const customer = await Customer.create({
      ...req.body,
      assigned_role: assigned_to || null // ✅ FIXED MAPPING
    });

    res.status(201).json({
      success: true,
      message: "Customer saved successfully",
      data: customer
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
   GET ALL CUSTOMERS
====================== */
router.get("/customers", async (req, res) => {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ======================
   UPDATE CUSTOMER
====================== */
router.put("/customers/:id", async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(
    req.params.id,
    {
      ...req.body,
      assigned_role: req.body.assigned_to || null
    },
    { new: true }
  );

  res.json({
    success: true,
    message: "Customer updated",
    data: customer
  });
});

/* ======================
   DELETE CUSTOMER
====================== */
router.delete("/customers/:id", async (req, res) => {
  await Customer.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Customer deleted" });
});

module.exports = router;
