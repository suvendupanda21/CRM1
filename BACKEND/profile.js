const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/* =========================
   SCHEMA + MODEL
========================= */
const companyProfileSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true },
    logo: { type: String }, // filename or URL
    email: { type: String },
    phone: { type: String },
    address: { type: String },
    timezone: { type: String }
  },
  { timestamps: true }
);

// SINGLE PROFILE ONLY
const CompanyProfile =
  mongoose.models.CompanyProfile ||
  mongoose.model("CompanyProfile", companyProfileSchema);

/* =========================
   GET COMPANY PROFILE
   GET /api/company-profile
========================= */
router.get("/company-profile", async (req, res) => {
  try {
    const profile = await CompanyProfile.findOne();
    res.json(profile || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   CREATE / UPDATE PROFILE
   POST /api/company-profile
========================= */
router.post("/company-profile", async (req, res) => {
  try {
    const {
      companyName,
      logo,
      email,
      phone,
      address,
      timezone
    } = req.body;

    if (!companyName) {
      return res.status(400).json({
        success: false,
        message: "Company Name is required"
      });
    }

    let profile = await CompanyProfile.findOne();

    if (profile) {
      // UPDATE EXISTING
      profile.companyName = companyName;
      profile.logo = logo;
      profile.email = email;
      profile.phone = phone;
      profile.address = address;
      profile.timezone = timezone;
      await profile.save();
    } else {
      // CREATE NEW
      profile = await CompanyProfile.create({
        companyName,
        logo,
        email,
        phone,
        address,
        timezone
      });
    }

    res.json({
      success: true,
      message: "Company profile saved successfully",
      data: profile
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
