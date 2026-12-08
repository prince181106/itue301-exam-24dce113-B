import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/" className="brand-link">
          MediSlot
        </Link>
      </div>

      <div className="nav-links">
        {!token && <Link to="/">Login</Link>}

        {token && role !== "doctor" && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        {token && role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
      </div>

      {token && (
        <div className="nav-user">
          <span className="user-badge">
            {user?.name || "User"} ({role})
          </span>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default NavBar;
