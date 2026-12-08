import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";

const STATUS_COLORS = {
  booked: "#2563eb",
  "checked-in": "#0d9488",
  "in-consultation": "#ea580c",
  completed: "#16a34a",
  cancelled: "#6b7280",
};

const NEXT_BUTTON_LABEL = {
  booked: "Check In",
  "checked-in": "Start Consultation",
  "in-consultation": "Complete",
};

function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAllAppointments() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/appointments`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.status === 401) {
          logout();
          navigate("/");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load clinic appointments.");
        }

        const data = await response.json();
        setQueue(data.appointments || []);
      } catch (err) {
        setError(err.message || "Unable to load clinic appointments.");
      } finally {
        setLoading(false);
      }
    }

    fetchAllAppointments();
  }, [token, logout, navigate]);

  async function handleAdvanceStatus(id) {
    try {
      const response = await fetch(`${API_URL}/appointments/${id}/status`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        logout();
        navigate("/");
        return;
      }

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Unable to update status.");
        return;
      }

      const updated = data.appointment;
      setQueue((prev) =>
        prev.map((item) =>
          item._id === id ? { ...item, status: updated.status } : item
        )
      );
    } catch {
      setError("Unable to update appointment status.");
    }
  }

  return (
    <div className="page-container">
      <h2>Doctor Panel</h2>
      <p className="subtitle">
        Manage clinic appointments and move patients through the visit
      </p>

      {loading && <p className="loading-text">Loading clinic queue...</p>}
      {!loading && error && <p className="error-text">{error}</p>}
      {!loading && !error && queue.length === 0 && (
        <p>No appointments booked yet.</p>
      )}

      {!loading && !error && queue.length > 0 && (
        <div className="appointments-grid">
          {queue.map((item) => {
            const actionLabel = NEXT_BUTTON_LABEL[item.status];
            return (
              <div key={item._id} className="appointment-card">
                <div className="card-header">
                  <span className="appointment-no">#{item.appointmentNo}</span>
                  <span
                    className="status-pill"
                    style={{
                      backgroundColor: STATUS_COLORS[item.status] || "#6b7280",
                    }}
                  >
                    {item.status}
                  </span>
                </div>
                <div className="card-body">
                  <p>
                    <strong>Patient:</strong>{" "}
                    {item.patientId?.name || "Patient"}
                  </p>
                  <p>
                    <strong>Doctor:</strong>{" "}
                    {item.doctorId?.name || "Doctor"}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(item.date).toLocaleDateString("en-GB")}
                  </p>
                  <p>
                    <strong>Time Slot:</strong> {item.timeSlot}
                  </p>
                  <p>
                    <strong>Visit Type:</strong> {item.visitType}
                  </p>
                </div>
                {actionLabel && (
                  <div className="card-footer">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleAdvanceStatus(item._id)}
                    >
                      {actionLabel}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default DoctorPanel;
