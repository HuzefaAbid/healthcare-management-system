const Notification = require("../models/Notification");

// @desc    Handle appointment created event
// @route   POST /api/notifications/appointment-created
// @access  Internal (from appointment service)
exports.handleAppointmentCreated = async (req, res) => {
  try {
    const { appointment, patient, doctor } = req.body;

    // Notification for patient
    await Notification.create({
      userId: patient._id,
      type: "appointment_created",
      title: "Appointment Booked",
      message: `Your appointment with Dr. ${doctor.name} on ${new Date(
        appointment.date
      ).toLocaleDateString()} at ${
        appointment.time
      } has been booked and is pending approval.`,
      appointmentId: appointment._id,
      metadata: {
        doctorName: doctor.name,
        doctorSpecialization: doctor.specialization,
        date: appointment.date,
        time: appointment.time,
      },
    });

    // Notification for doctor
    await Notification.create({
      userId: doctor._id,
      type: "appointment_created",
      title: "New Appointment Request",
      message: `New appointment request from ${patient.name} for ${new Date(
        appointment.date
      ).toLocaleDateString()} at ${appointment.time}.`,
      appointmentId: appointment._id,
      metadata: {
        patientName: patient.name,
        patientEmail: patient.email,
        date: appointment.date,
        time: appointment.time,
        reason: appointment.reason,
      },
    });

    console.log("✅ Notifications created for appointment booking");
    res.json({ success: true, message: "Notifications sent" });
  } catch (error) {
    console.error("Error creating notifications:", error);
    res.status(500).json({ message: "Error creating notifications" });
  }
};

// @desc    Handle appointment approved event
// @route   POST /api/notifications/appointment-approved
// @access  Internal (from appointment service)
exports.handleAppointmentApproved = async (req, res) => {
  try {
    const { appointment, patient, doctor } = req.body;

    // Notification for patient
    await Notification.create({
      userId: patient._id,
      type: "appointment_approved",
      title: "Appointment Approved! ✓",
      message: `Great news! Dr. ${
        doctor.name
      } has approved your appointment for ${new Date(
        appointment.date
      ).toLocaleDateString()} at ${appointment.time}.`,
      appointmentId: appointment._id,
      metadata: {
        doctorName: doctor.name,
        date: appointment.date,
        time: appointment.time,
      },
    });

    console.log("✅ Notification sent for appointment approval");
    res.json({ success: true, message: "Notification sent" });
  } catch (error) {
    console.error("Error creating notification:", error);
    res.status(500).json({ message: "Error creating notification" });
  }
};

// @desc    Handle appointment rejected event
// @route   POST /api/notifications/appointment-rejected
// @access  Internal (from appointment service)
exports.handleAppointmentRejected = async (req, res) => {
  try {
    const { appointment, patient, doctor } = req.body;

    // Notification for patient
    await Notification.create({
      userId: patient._id,
      type: "appointment_rejected",
      title: "Appointment Update",
      message: `Unfortunately, Dr. ${
        doctor.name
      } cannot accommodate your appointment on ${new Date(
        appointment.date
      ).toLocaleDateString()}. Please book another slot.`,
      appointmentId: appointment._id,
      metadata: {
        doctorName: doctor.name,
        date: appointment.date,
        time: appointment.time,
      },
    });

    console.log("✅ Notification sent for appointment rejection");
    res.json({ success: true, message: "Notification sent" });
  } catch (error) {
    console.error("Error creating notification:", error);
    res.status(500).json({ message: "Error creating notification" });
  }
};

// @desc    Handle appointment completed event
// @route   POST /api/notifications/appointment-completed
// @access  Internal (from appointment service)
exports.handleAppointmentCompleted = async (req, res) => {
  try {
    const { appointment, patient, doctor } = req.body;

    // Notification for patient
    await Notification.create({
      userId: patient._id,
      type: "appointment_completed",
      title: "Appointment Completed",
      message: `Your appointment with Dr. ${doctor.name} has been marked as completed. Take care!`,
      appointmentId: appointment._id,
      metadata: {
        doctorName: doctor.name,
        date: appointment.date,
        time: appointment.time,
      },
    });

    console.log("✅ Notification sent for appointment completion");
    res.json({ success: true, message: "Notification sent" });
  } catch (error) {
    console.error("Error creating notification:", error);
    res.status(500).json({ message: "Error creating notification" });
  }
};

// @desc    Get user notifications
// @route   GET /api/notifications/user/:userId
// @access  Public (should be protected in production)
exports.getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching notifications" });
  }
};

// @desc    Mark notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Public (should be protected in production)
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({
      success: true,
      notification,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating notification" });
  }
};

// @desc    Get all notifications (Debug)
// @route   GET /api/notifications
// @access  Public
exports.getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching notifications" });
  }
};
