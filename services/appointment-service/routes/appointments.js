const express = require("express");
const router = express.Router();
const appointmentController = require("../controllers/appointmentController");
const { protect, authorize } = require("../middleware/auth");

// Patient routes
router.post(
  "/book",
  protect,
  authorize("patient"),
  appointmentController.bookAppointment
);
router.get(
  "/my-appointments",
  protect,
  authorize("patient"),
  appointmentController.getMyAppointments
);

// Doctor routes
router.get(
  "/doctor-appointments",
  protect,
  authorize("doctor"),
  appointmentController.getDoctorAppointments
);
router.patch(
  "/:id/status",
  protect,
  authorize("doctor"),
  appointmentController.updateAppointmentStatus
);

// General routes
router.get("/", protect, appointmentController.getAllAppointments);

module.exports = router;
