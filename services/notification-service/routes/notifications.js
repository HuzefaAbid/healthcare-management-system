const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notificationController");

// Event handlers (called by appointment service)
router.post(
  "/appointment-created",
  notificationController.handleAppointmentCreated
);
router.post(
  "/appointment-approved",
  notificationController.handleAppointmentApproved
);
router.post(
  "/appointment-rejected",
  notificationController.handleAppointmentRejected
);
router.post(
  "/appointment-completed",
  notificationController.handleAppointmentCompleted
);

// User-facing routes
router.get("/user/:userId", notificationController.getUserNotifications);
router.patch("/:id/read", notificationController.markAsRead);
router.get("/", notificationController.getAllNotifications);

module.exports = router;
