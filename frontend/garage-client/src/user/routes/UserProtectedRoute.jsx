import { Navigate } from "react-router-dom";

function UserProtectedRoute({ children }) {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default UserProtectedRoute;
