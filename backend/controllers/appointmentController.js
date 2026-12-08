const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

const NEXT_STATUS_MAP = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType = "in-person" } = req.body;

    // (a) Return 400 if doctor does not exist or is not available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? "Selected doctor does not exist"
          : "Selected doctor is currently unavailable",
      });
    }

    // Store date at midnight UTC so bookings for the same day compare equal
    const normalizedDate = new Date(`${date}T00:00:00.000Z`);

    // (b) Return 409 if the same doctor already has a non-cancelled appointment
    const existingSlot = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: "cancelled" },
    });

    if (existingSlot) {
      return res.status(409).json({
        success: false,
        message: "This time slot is already booked for the selected doctor",
      });
    }

    // (c) Compute fee on the server, ignoring any fee sent by the client
    const fee =
      visitType === "video"
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // (d) Generate a unique appointmentNo
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const appointmentNo = `MS${Date.now()}${randomDigits}`;

    // (e) Save appointment, emit background reminder event, and return 201
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date: normalizedDate,
      timeSlot,
      visitType,
      fee,
      status: "booked",
    });

    appointmentEvents.emit("appointment-booked", {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date,
      timeSlot,
    });

    res.status(201).json({
      success: true,
      appointmentNo: appointment.appointmentNo,
      appointment,
    });
  } catch (error) {
    next(error);
  }
}

async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
}

async function getAllAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find()
      .populate("patientId", "name phone")
      .populate("doctorId", "name specialization")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    next(error);
  }
}

async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // Owner-only check
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: you can only cancel your own appointment",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
}

async function updateAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const expectedNext = NEXT_STATUS_MAP[appointment.status];
    if (!expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Cannot advance appointment from '${appointment.status}'`,
      });
    }

    // If client specifies a target status, reject backward or skipped moves
    if (req.body?.status && req.body.status !== expectedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition: '${appointment.status}' can only move to '${expectedNext}'`,
      });
    }

    appointment.status = expectedNext;
    await appointment.save();

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getAllAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
