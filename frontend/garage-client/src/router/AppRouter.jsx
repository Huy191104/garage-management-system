import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AdminLayout from "../admin/layouts/AdminLayout";
import UserLayout from "../user/layouts/UserLayout";

import AdminRouter from "../admin/routes/AdminRouter";
import UserRouter from "../user/routes/UserRouter";

import Login from "../shared/components/Login";
import Register from "../shared/components/Register";
import AdminLogin from "../admin/pages/AdminLogin";
import Forbidden from "../shared/components/Forbidden";
import ProtectedRoute from "../admin/routes/ProtectedRoute";

// Root redirect logic based on user authentication and role
const RootRedirect = () => {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  if (user) {
    const adminRoles = ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"];
    if (adminRoles.includes(user.role)) {
      return <Navigate to="/admin/dashboard" replace />;
    }
  }
  return <Navigate to="/home" replace />;
};

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Base and Auth Routes */}
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/forbidden" element={<Forbidden />} />

        {/* ADMIN PORTAL */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="*" element={<AdminRouter />} />
        </Route>

        {/* CUSTOMER PORTAL */}
        <Route
          path="/*"
          element={
            <UserLayout />
          }
        >
          <Route path="*" element={<UserRouter />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
