const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const { protect } = require("../middleware/auth");

// Public routes
router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("phone").notEmpty().withMessage("Phone number is required"),
    body("role")
      .isIn(["patient", "doctor"])
      .withMessage("Role must be patient or doctor"),
  ],
  authController.register
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
    body("role")
      .isIn(["patient", "doctor"])
      .withMessage("Role must be patient or doctor"),
  ],
  authController.login
);

// Protected routes
router.post("/logout", protect, authController.logout);
router.get("/me", protect, authController.getMe);
router.get("/doctors", protect, authController.getDoctors);
router.get("/patients", protect, authController.getPatients);

module.exports = router;
