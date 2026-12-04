import { Navigate, useLocation } from "react-router-dom";
import { getSession } from "../services/authService";

/* Anyone who is not logged in is sent to the login page. */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  if (!getSession()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}