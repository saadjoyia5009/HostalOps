// PATTERN: Proxy | CATEGORY: Structural
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Forbidden } from "../pages/Forbidden";

export function ProtectedRoute({ children, role }) {
  const { user } = useAuth();
  const location = useLocation();
  const userRole = user?.role?.toLowerCase();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && userRole !== role.toLowerCase()) {
    return <Forbidden />;
  }
  return children;
}
