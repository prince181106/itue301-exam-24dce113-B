import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth();

  // Redirect to LoginPage (/) if there is no token
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If a specific role is required (e.g., "doctor") and user role does not match
  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
}

export default ProtectedRoute;
