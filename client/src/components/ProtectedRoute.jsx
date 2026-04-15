import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/use-auth.js";

export function ProtectedRoute({ children, roles }) {
  const location = useLocation();
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="state-card">Loading your secure workspace...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  if (roles?.length && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
