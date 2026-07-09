import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const adminRoles = ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"];
  if (!adminRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
}

export default ProtectedRoute;