const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

// IMPORTANT: model names must match exactly
const { Lead } = require("./leads");
const {Customer} = require("./customers.js");
const {Deal} = require("./sales.js");  

/* ======================
   OVERVIEW / DASHBOARD
====================== */
router.get("/overview", async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const totalCustomers = await Customer.countDocuments();

    const openDeals = await Deal.countDocuments({
      stage: { $ne: "Closed Won" }
    });

    const revenueAgg = await Deal.aggregate([
      { $match: { stage: "Closed Won" } },
      {
        $group: {
          _id: null,
          total: { $sum: "$dealValue" }
        }
      }
    ]);

    const revenue = revenueAgg[0]?.total || 0;

    res.json({
      success: true,
      data: {
        totalLeads,
        totalCustomers,
        openDeals,
        revenue
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
