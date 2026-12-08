const EventEmitter = require("events");

class AppointmentEmitter extends EventEmitter {}

// Export a single shared EventEmitter instance
module.exports = new AppointmentEmitter();
