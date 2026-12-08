import { useState } from "react";

const INITIAL_QUEUE = [
  {
    appointmentNo: "MS-201",
    patientName: "Aarav Sharma",
    timeSlot: "09:00",
    visitType: "in-person",
    status: "booked",
  },
  {
    appointmentNo: "MS-202",
    patientName: "Diya Verma",
    timeSlot: "09:30",
    visitType: "video",
    status: "checked-in",
  },
];

function DoctorPanel() {
  const [queue, setQueue] = useState(INITIAL_QUEUE);

  function updateStatus(appointmentNo, nextStatus) {
    setQueue((prev) =>
      prev.map((item) =>
        item.appointmentNo === appointmentNo
          ? { ...item, status: nextStatus }
          : item
      )
    );
  }

  return (
    <div className="page-container">
      <h2>Doctor Panel</h2>
      <p className="subtitle">
        Manage today&apos;s patient queue (lazy-loaded route for role: doctor)
      </p>

      <div className="appointments-grid">
        {queue.map((item) => (
          <div key={item.appointmentNo} className="appointment-card">
            <div className="card-header">
              <span className="appointment-no">#{item.appointmentNo}</span>
              <span className="status-pill" style={{ backgroundColor: "#0d9488" }}>
                {item.status}
              </span>
            </div>
            <div className="card-body">
              <p>
                <strong>Patient:</strong> {item.patientName}
              </p>
              <p>
                <strong>Time Slot:</strong> {item.timeSlot}
              </p>
              <p>
                <strong>Visit Type:</strong> {item.visitType}
              </p>
            </div>
            <div className="card-footer">
              {item.status === "booked" && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => updateStatus(item.appointmentNo, "checked-in")}
                >
                  Check In
                </button>
              )}
              {item.status === "checked-in" && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    updateStatus(item.appointmentNo, "in-consultation")
                  }
                >
                  Start Consultation
                </button>
              )}
              {item.status === "in-consultation" && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => updateStatus(item.appointmentNo, "completed")}
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DoctorPanel;
