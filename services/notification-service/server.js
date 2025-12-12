const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const notificationRoutes = require("./routes/notifications");

const app = express();

// Security Middleware
// Helmet - Set secure HTTP headers
app.use(helmet());

// Rate limiting - Prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// Data sanitization against NoSQL injection attacks
app.use(mongoSanitize());

// Basic Middleware
app.use(express.json({ limit: "10kb" })); // Body limit to prevent large payload attacks
app.use(cors());

// Routes
app.use("/api/notifications", notificationRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "Notification Service is running",
    timestamp: new Date(),
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Notification Service: Connected to MongoDB");
    const PORT = process.env.PORT || 5003;
    app.listen(PORT, () => {
      console.log(`Notification Service running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  });

module.exports = app;
