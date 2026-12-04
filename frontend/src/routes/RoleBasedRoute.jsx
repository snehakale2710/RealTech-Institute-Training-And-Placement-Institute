import { Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { getSession, homeFor } from "../services/authService";

/* Only lets the matching role in. A student who types an /admin URL
   lands on the student dashboard, and the other way round. */
export default function RoleBasedRoute({ role, children }) {
  const session = getSession();
  return (
    <ProtectedRoute>
      {session?.role === role ? (
        children
      ) : (
        <Navigate to={homeFor(session?.role)} replace />
      )}
    </ProtectedRoute>
  );
}