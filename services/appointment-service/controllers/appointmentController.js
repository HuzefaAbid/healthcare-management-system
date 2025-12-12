const Appointment = require("../models/Appointment");
const User = require("../models/User");
const eventEmitter = require("../events/appointmentEvents");
const axios = require("axios");

// @desc    Book an appointment
// @route   POST /api/appointments/book
// @access  Private (Patient)
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;
    const patientId = req.user.id;

    // Validate input
    if (!doctorId || !date || !time || !reason) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Create appointment
    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date,
      time,
      reason,
      status: "pending",
    });

    // Emit event for notification service
    eventEmitter.emit("appointment:created", {
      appointmentId: appointment._id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      date: appointment.date,
      time: appointment.time,
    });

    // Emit socket event for real-time update
    const io = req.app.get("io");
    if (io) {
      console.log("Emitting appointmentCreated event:", appointment._id);
      io.emit("appointmentCreated", appointment);
    } else {
      console.log("Socket.IO instance not found!");
    }

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error("Booking error:", error);
    res
      .status(500)
      .json({ message: "Error booking appointment", error: error.message });
  }
};

// @desc    Get patient's appointments
// @route   GET /api/appointments/my-appointments
// @access  Private (Patient)
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      patientId: req.user.id,
    }).sort({ date: -1 });

    res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching appointments" });
  }
};

// @desc    Get doctor's appointments
// @route   GET /api/appointments/doctor-appointments
// @access  Private (Doctor)
exports.getDoctorAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.user.id }).sort(
      { date: -1 }
    );

    res.json({
      success: true,
      appointments,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching appointments" });
  }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
// @access  Private (Doctor)
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Find appointment
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Verify the doctor owns this appointment
    if (appointment.doctorId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this appointment" });
    }

    // Update status
    appointment.status = status;
    await appointment.save();

    // Emit appropriate event
    const eventData = {
      appointmentId: appointment._id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      status: appointment.status,
      date: appointment.date,
      time: appointment.time,
    };

    if (status === "approved") {
      eventEmitter.emit("appointment:approved", eventData);
    } else if (status === "rejected") {
      eventEmitter.emit("appointment:rejected", eventData);
    } else if (status === "completed") {
      eventEmitter.emit("appointment:completed", eventData);
    }

    // Emit socket event for real-time update
    const io = req.app.get("io");
    if (io) {
      console.log(
        "Emitting appointmentUpdated event:",
        appointment._id,
        "Status:",
        appointment.status
      );
      io.emit("appointmentUpdated", appointment);
    } else {
      console.log("Socket.IO instance not found!");
    }

    res.json({
      success: true,
      message: `Appointment ${status} successfully`,
      appointment,
    });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ message: "Error updating appointment status" });
  }
};

// @desc    Get all appointments (Admin/Debug)
// @route   GET /api/appointments
// @access  Private
exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: -1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching appointments" });
  }
};
