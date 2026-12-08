import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000/api/v1";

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

// Fallback doctors used only if backend is not running yet during Task 1
const SAMPLE_DOCTORS = [
  {
    _id: "doc1",
    name: "Dr. Asha Patel",
    specialization: "General Physician",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    _id: "doc2",
    name: "Dr. Rohan Mehta",
    specialization: "Cardiologist",
    consultationFee: 800,
    isAvailable: true,
  },
  {
    _id: "doc3",
    name: "Dr. Priya Shah",
    specialization: "Dermatologist",
    consultationFee: 600,
    isAvailable: true,
  },
];

function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Controlled form inputs
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchDoctors() {
      setLoadingDoctors(true);
      try {
        const response = await fetch(`${API_BASE}/doctors`);
        if (!response.ok) throw new Error("Failed to load doctors");
        const data = await response.json();
        const list = data.doctors || data;
        setDoctors(list);
        if (list.length > 0) {
          setSelectedDoctorId(list[0]._id);
        }
      } catch {
        // Fallback to sample doctors when backend is not yet implemented
        setDoctors(SAMPLE_DOCTORS);
        setSelectedDoctorId(SAMPLE_DOCTORS[0]._id);
      } finally {
        setLoadingDoctors(false);
      }
    }

    fetchDoctors();
  }, []);

  // Derive payable fee during render (not stored in separate useState)
  const selectedDoctor = doctors.find((doc) => doc._id === selectedDoctorId);
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: selectedDoctorId,
          date,
          timeSlot,
          visitType,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      setMessage(`Appointment booked! No: ${data.appointmentNo || "Confirmed"}`);
    } catch (err) {
      if (err.message === "Failed to fetch" && selectedDoctor) {
        // Save demo booking locally so MyAppointmentsPage shows it in Task 1
        const existing = JSON.parse(
          localStorage.getItem("medislot_demo_appointments") || "[]"
        );
        const newBooking = {
          appointmentNo: `MS-${100 + existing.length + 1}`,
          doctorName: selectedDoctor.name,
          date,
          timeSlot,
          visitType,
          status: "booked",
          fee: payableFee,
        };
        localStorage.setItem(
          "medislot_demo_appointments",
          JSON.stringify([newBooking, ...existing])
        );
        setMessage(
          `Demo appointment booked (${newBooking.appointmentNo}). View it in My Appointments.`
        );
      } else {
        setMessage(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>Book Appointment</h2>

        {loadingDoctors ? (
          <p className="loading-text">Loading doctors...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="doctor">Doctor</label>
              <select
                id="doctor"
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                required
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} - {doc.specialization} (₹{doc.consultationFee})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">Time Slot</label>
              <select
                id="timeSlot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">Visit Type</label>
              <select
                id="visitType"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="in-person">In-Person</option>
                <option value="video">Video (20% off)</option>
              </select>
            </div>

            <div className="fee-box">
              <strong>Payable fee: ₹{payableFee}</strong>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Booking..." : "Confirm Booking"}
            </button>
          </form>
        )}

        {message && <p className="info-text">{message}</p>}
      </div>
    </div>
  );
}

export default BookAppointmentPage;
