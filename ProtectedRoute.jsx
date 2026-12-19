import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {

  const { user, loading } = useAuth();

  // Show loading while checking authentication
  if (loading) {
    return (
      <div className="page-loader">
        Loading your portal...
      </div>
    );
  }

  // If user is not logged in, redirect to Login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If user is logged in, allow access
  return <Outlet />;
}
