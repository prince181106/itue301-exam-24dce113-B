const mongoose = require("mongoose");

const ALLOWED_TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

const ALLOWED_VISIT_TYPES = ["in-person", "video"];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Valid doctorId is required",
    });
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({
      success: false,
      message: "Valid date in YYYY-MM-DD format is required",
    });
  }

  // Check that date is not in the past (compare YYYY-MM-DD strings in local time)
  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: "Invalid calendar date",
    });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsedDate < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past",
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "timeSlot must be one of the allowed clinic slots (09:00 to 12:30)",
    });
  }

  if (!visitType || !ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "visitType must be 'in-person' or 'video'",
    });
  }

  next();
}

module.exports = validateAppointment;
