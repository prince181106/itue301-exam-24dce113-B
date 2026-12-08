const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");
const { cache, DOCTORS_CACHE_KEY } = require("../config/cache");

async function getDoctors(req, res, next) {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors !== undefined) {
      res.set("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);

    res.set("X-Cache", "MISS");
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

    // Invalidate doctors cache so next GET /doctors is a MISS
    cache.del(DOCTORS_CACHE_KEY);

    res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDoctors, toggleDoctorAvailability };
