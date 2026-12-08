import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { API_URL } from "../config/api";

function LoginPage() {
  const [mode, setMode] = useState("login"); // "login" | "signup"

  // Login & Signup fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  function switchMode(nextMode) {
    setMode(nextMode);
    setError("");
    setSuccessMsg("");
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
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
          ? "Backend server is not running yet."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role: "patient",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }

      setSuccessMsg("Signup successful! Please log in with your email and password.");
      setName("");
      setPhone("");
      setPassword("");
      setMode("login");
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Backend server is not running yet."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  // Fill seeded doctor credentials so Login gets a real JWT from the backend
  function fillDoctorCredentials() {
    setMode("login");
    setEmail("doctor@medislot.com");
    setPassword("doctor123");
    setError("");
  }

  return (
    <div className="page-container">
      <div className="card form-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === "signup" ? "active" : ""}`}
            onClick={() => switchMode("signup")}
          >
            Patient Sign Up
          </button>
        </div>

        <h2>{mode === "login" ? "MediSlot Login" : "Patient Registration"}</h2>
        <p className="subtitle">
          {mode === "login"
            ? "Sign in to book or manage clinic appointments"
            : "Create a patient account, then log in to book appointments"}
        </p>

        {error && <p className="error-text">{error}</p>}
        {successMsg && <p className="info-text">{successMsg}</p>}

        {mode === "login" ? (
          <form onSubmit={handleLogin}>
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
        ) : (
          <form onSubmit={handleSignup}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                minLength={6}
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Creating account..." : "Sign Up"}
            </button>
          </form>
        )}

        <div className="demo-section">
          <p className="demo-label">
            Seeded Doctor Account: <code>doctor@medislot.com</code> / <code>doctor123</code>
          </p>
          <div className="demo-buttons">
            <button
              type="button"
              className="btn-secondary"
              onClick={fillDoctorCredentials}
            >
              Fill Doctor Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
