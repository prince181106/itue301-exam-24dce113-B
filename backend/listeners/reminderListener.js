const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Appointment ${appointmentNo} with ${doctorName} on ${date} at ${timeSlot}`
    );

    // Simulate a 2-second async SMS reminder without blocking the HTTP response
    setTimeout(() => {
      try {
        console.log(
          `[REMINDER] done  | ${new Date().toISOString()} | SMS sent for ${appointmentNo}`
        );
      } catch (err) {
        console.error("[REMINDER] error in async callback:", err.message);
      }
    }, 2000);
  } catch (err) {
    console.error("[REMINDER] error:", err.message);
  }
});
