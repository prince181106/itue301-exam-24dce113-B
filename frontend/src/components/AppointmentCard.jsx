// Colour-map object for appointment status badges
const STATUS_COLORS = {
  booked: "#2563eb", // blue
  "checked-in": "#0d9488", // teal
  "in-consultation": "#ea580c", // orange
  completed: "#16a34a", // green
  cancelled: "#6b7280", // grey
};

// Helper to format YYYY-MM-DD or ISO date string as DD/MM/YYYY
function formatDate(dateValue) {
  if (!dateValue) return "";
  const dateObj = new Date(dateValue);
  if (Number.isNaN(dateObj.getTime())) return dateValue;

  const day = String(dateObj.getDate()).padStart(2, "0");
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const year = dateObj.getFullYear();
  return `${day}/${month}/${year}`;
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || "#6b7280";

  return (
    <div className="appointment-card">
      <div className="card-header">
        <span className="appointment-no">#{appointmentNo}</span>
        <div className="badge-group">
          {visitType === "video" && <span className="video-tag">VIDEO</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="card-body">
        <p>
          <strong>Doctor:</strong> {doctorName}
        </p>
        <p>
          <strong>Date:</strong> {formatDate(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong> {visitType}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === "booked" && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export default AppointmentCard;
