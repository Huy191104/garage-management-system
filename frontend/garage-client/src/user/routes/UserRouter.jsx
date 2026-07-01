import { Routes, Route, Navigate } from "react-router-dom";

import Home from "../pages/Home/Home";
import Services from "../pages/Services/Services";
import Booking from "../pages/Booking/Booking";
import MyVehicles from "../pages/MyVehicles/MyVehicles";
import RepairTracking from "../pages/RepairTracking/RepairTracking";
import Invoice from "../pages/Invoice/Invoice";
import Profile from "../pages/Profile/Profile";
import UserProtectedRoute from "./UserProtectedRoute";

function UserRouter() {
  return (
    <Routes>
      <Route path="home" element={<Home />} />
      <Route path="services" element={<Services />} />
      <Route path="booking" element={<Booking />} />
      
      <Route path="my-vehicles" element={
        <UserProtectedRoute>
          <MyVehicles />
        </UserProtectedRoute>
      } />
      
      <Route path="repair-tracking" element={<RepairTracking />} />
      
      <Route path="invoice" element={
        <UserProtectedRoute>
          <Invoice />
        </UserProtectedRoute>
      } />
      
      <Route path="profile" element={
        <UserProtectedRoute>
          <Profile />
        </UserProtectedRoute>
      } />
      
      {/* Fallback to home */}
      <Route path="" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default UserRouter;
