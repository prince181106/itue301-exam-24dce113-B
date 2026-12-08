import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";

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

function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // Controlled form inputs
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function fetchDoctors() {
      setLoadingDoctors(true);
      setFetchError("");

      try {
        const response = await fetch(`${API_URL}/doctors`);
        if (!response.ok) {
          throw new Error("Failed to load doctors");
        }
        const data = await response.json();
        const list = data.doctors || data;
        setDoctors(list);
        if (list.length > 0) {
          setSelectedDoctorId(list[0]._id);
        }
      } catch {
        setFetchError("Unable to load doctors. Please check the backend server.");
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
    setSuccessMsg("");
    setErrorMsg("");
    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/appointments`, {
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

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      const apptNo = data.appointmentNo || data.appointment?.appointmentNo;
      setSuccessMsg(`Appointment booked! Appointment No: ${apptNo}`);
    } catch (err) {
      setErrorMsg(err.message || "Unable to book appointment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>Book Appointment</h2>

        {loadingDoctors && <p className="loading-text">Loading doctors...</p>}
        {!loadingDoctors && fetchError && <p className="error-text">{fetchError}</p>}

        {!loadingDoctors && !fetchError && (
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

        {successMsg && <p className="info-text">{successMsg}</p>}
        {errorMsg && <p className="error-text">{errorMsg}</p>}
      </div>
    </div>
  );
}

export default BookAppointmentPage;
