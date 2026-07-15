import { Routes, Route, Navigate } from "react-router-dom";

import Home from "../pages/Home/Home";
import Services from "../pages/Services/Services";
import ServiceDetail from "../pages/Services/ServiceDetail";
import Booking from "../pages/Booking/Booking";
import MyVehicles from "../pages/MyVehicles/MyVehicles";
import RepairTracking from "../pages/RepairTracking/RepairTracking";
import AppointmentTracking from "../pages/AppointmentTracking/AppointmentTracking";
import Invoice from "../pages/Invoice/Invoice";
import Profile from "../pages/Profile/Profile";
import SupportedBrands from "../pages/SupportedBrands/SupportedBrands";
import Contact from "../pages/Contact/Contact";
import PaymentCallback from "../pages/PaymentCallback/PaymentCallback";
import Support from "../pages/Support/Support";
import NewsListPage from "../pages/News/NewsListPage";
import NewsDetailPage from "../pages/News/NewsDetailPage";
import UserProtectedRoute from "./UserProtectedRoute";


function UserRouter() {
  return (
    <Routes>
      <Route path="home" element={<Home />} />
      <Route path="services" element={<Services />} />
      <Route path="services/:id" element={<ServiceDetail />} />
      <Route path="booking" element={<Booking />} />
      <Route path="supported-brands" element={<SupportedBrands />} />
      <Route path="contact" element={<Contact />} />
      <Route path="payment-callback" element={<PaymentCallback />} />
      <Route path="support" element={<Support />} />
      <Route path="news" element={<NewsListPage />} />
      <Route path="news/:slugOrId" element={<NewsDetailPage />} />
      
      <Route path="my-vehicles" element={
        <UserProtectedRoute>
          <MyVehicles />
        </UserProtectedRoute>
      } />
      
      <Route path="repair-tracking" element={<RepairTracking />} />

      <Route path="appointment-tracking" element={<AppointmentTracking />} />
      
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
