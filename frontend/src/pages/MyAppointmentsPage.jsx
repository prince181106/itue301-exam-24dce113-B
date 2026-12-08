import { useEffect, useState } from "react";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000/api/v1";

// Sample appointments for Task 1 offline preview
const SAMPLE_APPOINTMENTS = [
  {
    appointmentNo: "MS-101",
    doctorName: "Dr. Asha Patel",
    date: "2026-12-10",
    timeSlot: "09:30",
    visitType: "video",
    status: "booked",
    fee: 400,
  },
  {
    appointmentNo: "MS-102",
    doctorName: "Dr. Rohan Mehta",
    date: "2026-12-11",
    timeSlot: "10:00",
    visitType: "in-person",
    status: "checked-in",
    fee: 800,
  },
  {
    appointmentNo: "MS-103",
    doctorName: "Dr. Priya Shah",
    date: "2026-12-12",
    timeSlot: "11:30",
    visitType: "in-person",
    status: "completed",
    fee: 600,
  },
];

function MyAppointmentsPage() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMyAppointments() {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to fetch appointments");
        const data = await response.json();
        setAppointments(data.appointments || data);
      } catch {
        // Fallback to localStorage / sample appointments when backend is offline
        const saved = JSON.parse(
          localStorage.getItem("medislot_demo_appointments") || "null"
        );
        setAppointments(saved && saved.length > 0 ? saved : SAMPLE_APPOINTMENTS);
      } finally {
        setLoading(false);
      }
    }

    fetchMyAppointments();
  }, [token]);

  async function handleCancel(appointmentNo) {
    try {
      await fetch(`${API_BASE}/appointments/${appointmentNo}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Offline fallback: update local state & localStorage
    }

    setAppointments((prev) => {
      const updated = prev.map((item) =>
        item.appointmentNo === appointmentNo
          ? { ...item, status: "cancelled" }
          : item
      );
      localStorage.setItem("medislot_demo_appointments", JSON.stringify(updated));
      return updated;
    });
  }

  return (
    <div className="page-container">
      <h2>My Appointments</h2>

      {loading ? (
        <p className="loading-text">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <div className="appointments-grid">
          {appointments.map((appt) => (
            <AppointmentCard
              key={appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default MyAppointmentsPage;
