require("dotenv").config(); 
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const nodemailer = require("nodemailer");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", require("./signup"));
app.use("/api", require("./login"));
app.use("/api", require("./fpssd")); // Forgot Password (router exported from fpssd.js)

app.use("/api", require("./overview"));
app.use("/api", require("./leads"));
app.use("/api", require("./users"));
app.use("/api", require("./roles")); 
app.use("/api", require("./customers"));
app.use("/api", require("./sales"));
app.use("/api", require("./tasks")); 
app.use("/api", require("./communication"));
app.use("/api", require("./support"));
app.use("/api", require("./profile"));
app.use("/api", require("./custom"));


// Root route
app.get("/", (req, res) => {
  res.json({ status: "CRM API running" });
});


// const nodemailer = require("nodemailer");

app.get("/amu", async (req, res) => {
  console.log(`${process.env.MAIL_USER} - ${process.env.MAIL_PASS }`);
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER, // your gmail
        pass: process.env.MAIL_PASS, // your app password
      },
    });

    const info = await transporter.sendMail({
      from: `"PC CRM" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_USER, // send to yourself
      subject: "Test Mail From My App",
      text: "Hello Suvendu! Your Gmail is connected successfully 🚀",
      html: "<h2>Hello Suvendu! 🚀</h2><p>Your Gmail is working perfectly.</p>",
    });

    res.send("Mail sent successfully ✅");
  } catch (error) {
    console.error(error);
    res.status(500).send("Mail failed ❌");
  }
});


// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
