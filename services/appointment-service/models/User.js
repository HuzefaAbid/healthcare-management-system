const mongoose = require("mongoose");

// User schema for reference (lightweight version)
const userSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    role: String,
    specialization: String,
    phone: String,
  },
  {
    collection: "users",
    strict: false,
  }
);

module.exports = mongoose.model("User", userSchema);
