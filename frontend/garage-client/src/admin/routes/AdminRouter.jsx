import { Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "../pages/dashboard/Dashboard";
import Forbidden from "../../shared/components/Forbidden";

import CustomerList from "../pages/customers/CustomerList";
import CustomerCreate from "../pages/customers/CustomerCreate";
import CustomerEdit from "../pages/customers/CustomerEdit";
import CustomerDetail from "../pages/customers/CustomerDetail";

import VehicleList from "../pages/vehicles/VehicleList";
import VehicleCreate from "../pages/vehicles/VehicleCreate";
import VehicleEdit from "../pages/vehicles/VehicleEdit";
import VehicleDetail from "../pages/vehicles/VehicleDetail";

import VehicleBrandList from "../pages/vehicleBrands/VehicleBrandList";
import VehicleBrandCreate from "../pages/vehicleBrands/VehicleBrandCreate";
import VehicleBrandEdit from "../pages/vehicleBrands/VehicleBrandEdit";
import VehicleBrandDetail from "../pages/vehicleBrands/VehicleBrandDetail";

import RepairServiceList from "../pages/repairServices/RepairServiceList";
import RepairServiceCreate from "../pages/repairServices/RepairServiceCreate";
import RepairServiceEdit from "../pages/repairServices/RepairServiceEdit";

import ServiceCategoryList from "../pages/serviceCategories/ServiceCategoryList";
import ServiceCategoryCreate from "../pages/serviceCategories/ServiceCategoryCreate";
import ServiceCategoryEdit from "../pages/serviceCategories/ServiceCategoryEdit";

import PartList from "../pages/parts/PartList";
import PartCreate from "../pages/parts/PartCreate";
import PartEdit from "../pages/parts/PartEdit";

import RepairOrderList from "../pages/repairOrders/RepairOrderList";
import RepairOrderCreate from "../pages/repairOrders/RepairOrderCreate";
import RepairOrderEdit from "../pages/repairOrders/RepairOrderEdit";
import RepairOrderDetail from "../pages/repairOrders/RepairOrderDetail";

import InvoiceList from "../pages/invoices/InvoiceList";
import InvoiceCreate from "../pages/invoices/InvoiceCreate";
import InvoiceDetail from "../pages/invoices/InvoiceDetail";

import UserList from "../pages/users/UserList";
import UserCreate from "../pages/users/UserCreate";
import UserEdit from "../pages/users/UserEdit";

import RoleList from "../pages/roles/RoleList";
import RoleCreate from "../pages/roles/RoleCreate";
import RoleEdit from "../pages/roles/RoleEdit";

import RoleRoute from "./RoleRoute";

import AppointmentList from "../pages/appointments/AppointmentList";
import AppointmentCreate from "../pages/appointments/AppointmentCreate";
import AppointmentEdit from "../pages/appointments/AppointmentEdit";
import AppointmentDetail from "../pages/appointments/AppointmentDetail";

import BannerList from "../pages/banners/BannerList";
import BannerCreate from "../pages/banners/BannerCreate";
import BannerEdit from "../pages/banners/BannerEdit";

import PromotionList from "../pages/promotions/PromotionList";
import PromotionCreate from "../pages/promotions/PromotionCreate";
import PromotionEdit from "../pages/promotions/PromotionEdit";

import NewsCategoryList from "../pages/newsCategories/NewsCategoryList";
import NewsCategoryCreate from "../pages/newsCategories/NewsCategoryCreate";
import NewsCategoryEdit from "../pages/newsCategories/NewsCategoryEdit";

import NewsList from "../pages/news/NewsList";
import NewsCreate from "../pages/news/NewsCreate";
import NewsEdit from "../pages/news/NewsEdit";

function AdminRouter() {
  return (
    <Routes>
      <Route path="dashboard" element={<RoleRoute roles={["ADMIN", "MANAGER"]}><Dashboard /></RoleRoute>} />
      
      <Route path="forbidden" element={<Forbidden />} />

      <Route path="banners" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><BannerList /></RoleRoute>} />
      <Route path="banners/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><BannerCreate /></RoleRoute>} />
      <Route path="banners/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><BannerEdit /></RoleRoute>} />

      <Route path="promotions" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><PromotionList /></RoleRoute>} />
      <Route path="promotions/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><PromotionCreate /></RoleRoute>} />
      <Route path="promotions/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><PromotionEdit /></RoleRoute>} />

      <Route path="news" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><NewsList /></RoleRoute>} />
      <Route path="news/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><NewsCreate /></RoleRoute>} />
      <Route path="news/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><NewsEdit /></RoleRoute>} />

      <Route path="news-categories" element={<RoleRoute roles={["ADMIN","MANAGER"]}><NewsCategoryList /></RoleRoute>} />
      <Route path="news-categories/create" element={<RoleRoute roles={["ADMIN","MANAGER"]}><NewsCategoryCreate /></RoleRoute>} />
      <Route path="news-categories/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER"]}><NewsCategoryEdit /></RoleRoute>} />

      <Route path="roles" element={<RoleRoute roles={["ADMIN"]}><RoleList /></RoleRoute>}/>
      <Route path="roles/create" element={<RoleRoute roles={["ADMIN"]}><RoleCreate /></RoleRoute>} />
      <Route path="roles/edit/:id" element={<RoleRoute roles={["ADMIN"]}><RoleEdit /></RoleRoute>} />

      <Route path="customers" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><CustomerList /></RoleRoute>}/>
      <Route path="customers/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><CustomerCreate /></RoleRoute>} />
      <Route path="customers/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><CustomerEdit /></RoleRoute>} />
      <Route path="customers/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><CustomerDetail /></RoleRoute>} />

      <Route path="vehicles" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleList /></RoleRoute>} />
      <Route path="vehicles/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleCreate /></RoleRoute>} />
      <Route path="vehicles/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleEdit /></RoleRoute>} />
      <Route path="vehicles/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleDetail /></RoleRoute>} />

      <Route path="vehicle-brands" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleBrandList /></RoleRoute>} />
      <Route path="vehicle-brands/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleBrandCreate /></RoleRoute>} />
      <Route path="vehicle-brands/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleBrandEdit /></RoleRoute>} />
      <Route path="vehicle-brands/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><VehicleBrandDetail /></RoleRoute>} />

      <Route path="repair-services" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><RepairServiceList /></RoleRoute>} />
      <Route path="repair-services/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><RepairServiceCreate /></RoleRoute>} />
      <Route path="repair-services/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><RepairServiceEdit /></RoleRoute>} />

      <Route path="service-categories" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><ServiceCategoryList /></RoleRoute>} />
      <Route path="service-categories/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><ServiceCategoryCreate /></RoleRoute>} />
      <Route path="service-categories/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><ServiceCategoryEdit /></RoleRoute>} />

      <Route path="parts" element={<RoleRoute roles={["ADMIN","MANAGER","TECHNICIAN"]}><PartList /></RoleRoute>}/>
      <Route path="parts/create" element={<RoleRoute roles={["ADMIN","MANAGER","TECHNICIAN"]}><PartCreate /></RoleRoute>} />
      <Route path="parts/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","TECHNICIAN"]}><PartEdit /></RoleRoute>} />

      <Route path="repair-orders" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderList /></RoleRoute>}/>
      <Route path="repair-orders/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderDetail /></RoleRoute>} />
      <Route path="repair-orders/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderCreate /></RoleRoute>} />
      <Route path="repair-orders/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderEdit /></RoleRoute>} />
      <Route path="repair-orders/detail/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderDetail /></RoleRoute>} />

      <Route path="invoices" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><InvoiceList /></RoleRoute>} />
      <Route path="invoices/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><InvoiceCreate /></RoleRoute>} />
      <Route path="invoices/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><InvoiceDetail /></RoleRoute>} />

      <Route path="appointments" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><AppointmentList /></RoleRoute>} />
      <Route path="appointments/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><AppointmentCreate /></RoleRoute>} />
      <Route path="appointments/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><AppointmentEdit /></RoleRoute>} />
      <Route path="appointments/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><AppointmentDetail /></RoleRoute>} />

      <Route path="users" element={<RoleRoute roles={["ADMIN"]}><UserList /></RoleRoute>}/>
      <Route path="users/create" element={<RoleRoute roles={["ADMIN"]}><UserCreate /></RoleRoute>} />
      <Route path="users/edit/:id" element={<RoleRoute roles={["ADMIN"]}><UserEdit /></RoleRoute>} />

      {/* Fallback to dashboard */}
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  );
}

export default AdminRouter;
