import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Client-side filter states
  const [statusFilter, setStatusFilter] = useState("All");
  const [visitTypeFilter, setVisitTypeFilter] = useState("All");

  useEffect(() => {
    async function fetchMyAppointments() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your appointments. Please try again.");
        }

        const data = await response.json();
        setAppointments(data.appointments || data);
      } catch {
        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchMyAppointments();
  }, [token, logout, navigate]);

  async function handleCancel(appointmentNo) {
    const target = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );
    const id = target?._id || appointmentNo;

    try {
      const response = await fetch(`${API_URL}/appointments/${id}/cancel`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to cancel appointment.");
        return;
      }

      const updated = data.appointment || data;
      // Update only that appointment in state from the API response
      setAppointments((prev) =>
        prev.map((item) =>
          item.appointmentNo === appointmentNo || item._id === id
            ? { ...item, ...updated, status: updated.status || "cancelled" }
            : item
        )
      );
    } catch {
      setError("Unable to cancel appointment. Please try again.");
    }
  }

  // Combine both filters on the already-fetched array (no new API request)
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === "All" || a.status === statusFilter) &&
      (visitTypeFilter === "All" || a.visitType === visitTypeFilter)
  );

  return (
    <div className="page-container">
      <h2>My Appointments</h2>

      <div className="filters-bar">
        <div className="filter-group">
          <label htmlFor="statusFilter">Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Visit Type:</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {loading && <p className="loading-text">Loading appointments...</p>}
      {!loading && error && <p className="error-text">{error}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <p>No appointments found.</p>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorName || appt.doctorId?.name || "Doctor"}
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
