const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");

async function getDoctors(req, res, next) {
  try {
    const doctors = await Doctor.find().sort({ name: 1 });
    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    next(error);
  }
}

async function toggleDoctorAvailability(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDoctors, toggleDoctorAvailability };
