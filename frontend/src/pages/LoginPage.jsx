import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000/api/v1";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      login(data.user, data.token);
      navigate(data.user.role === "doctor" ? "/doctor" : "/book");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Backend server is not running yet. Use Demo Login below to test Task 1."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  // Helper for testing Task 1 UI before backend is connected
  function handleDemoLogin(demoRole) {
    const demoUser =
      demoRole === "doctor"
        ? { name: "Dr. Asha Patel", email: "asha@medislot.com", role: "doctor" }
        : { name: "Aarav Sharma", email: "aarav@medislot.com", role: "patient" };

    login(demoUser, "demo-jwt-token");
    navigate(demoRole === "doctor" ? "/doctor" : "/book");
  }

  return (
    <div className="page-container">
      <div className="card form-card">
        <h2>MediSlot Login</h2>
        <p className="subtitle">Sign in to book or manage clinic appointments</p>

        {error && <p className="error-text">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="demo-section">
          <p className="demo-label">Task 1 Preview (Offline Demo Login):</p>
          <div className="demo-buttons">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleDemoLogin("patient")}
            >
              Demo Patient
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleDemoLogin("doctor")}
            >
              Demo Doctor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
