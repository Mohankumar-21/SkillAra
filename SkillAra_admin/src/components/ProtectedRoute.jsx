import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function roleAllowed(userRole, allowedRoles) {
  if (!allowedRoles?.length) return true;
  const normalized = String(userRole || "").toLowerCase();
  return allowedRoles.some((role) => {
    const r = String(role).toLowerCase();
    if (r === "super_admin" || r === "superadmin") {
      return normalized === "super_admin" || normalized === "superadmin";
    }
    return r === normalized;
  });
}

/**
 * UI route guard only — role checks here are NOT a security boundary.
 * The API enforces authorization on every request.
 */
export default function ProtectedRoute({ children, roles }) {
  const { user, sessionClaims, loading } = useAuth();
  const role = user?.role || sessionClaims?.role;

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!roleAllowed(role, roles)) return <Navigate to="/login" replace />;

  return children;
}
