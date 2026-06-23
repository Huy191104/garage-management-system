import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";

import CustomerList from "../pages/customers/CustomerList";
import CustomerCreate from "../pages/customers/CustomerCreate";
import CustomerEdit from "../pages/customers/CustomerEdit";
import CustomerDetail from "../pages/customers/CustomerDetail";

import Dashboard from "../pages/Dashboard";

import InvoiceList from "../pages/invoices/InvoiceList";
import InvoiceCreate from "../pages/invoices/InvoiceCreate";
import InvoiceDetail from "../pages/invoices/InvoiceDetail";

import Login from "../pages/Login";
import RoleRoute from "./RoleRoute";

import RoleList from "../pages/Roles/RoleList";
import RoleCreate from "../pages/Roles/RoleCreate";
import RoleEdit from "../pages/Roles/RoleEdit";

import PartList from "../pages/parts/PartList";
import PartCreate from "../pages/parts/PartCreate";
import PartEdit from "../pages/parts/PartEdit";

import RepairOrderList from "../pages/repairOrders/RepairOrderList";
import RepairOrderCreate from "../pages/repairOrders/RepairOrderCreate";
import RepairOrderEdit from "../pages/repairOrders/RepairOrderEdit";
import RepairOrderDetail from "../pages/repairOrders/RepairOrderDetail";

import ServiceCategoryList from "../pages/serviceCategories/ServiceCategoryList";
import ServiceCategoryCreate from "../pages/serviceCategories/ServiceCategoryCreate";
import ServiceCategoryEdit from "../pages/serviceCategories/ServiceCategoryEdit";

import RepairServiceList from "../pages/repairServices/RepairServiceList";
import RepairServiceCreate from "../pages/repairServices/RepairServiceCreate";
import RepairServiceEdit from "../pages/repairServices/RepairServiceEdit";

import UserList from "../pages/users/UserList";
import UserCreate from "../pages/users/UserCreate";
import UserEdit from "../pages/users/UserEdit";

import VehicleBrandList from "../pages/vehicleBrands/VehicleBrandList";
import VehicleBrandCreate from "../pages/vehicleBrands/VehicleBrandCreate";
import VehicleBrandEdit from "../pages/vehicleBrands/VehicleBrandEdit";
import VehicleBrandDetail from "../pages/vehicleBrands/VehicleBrandDetail";

import VehicleList from "../pages/vehicles/VehicleList";
import VehicleCreate from "../pages/vehicles/VehicleCreate";
import VehicleEdit from "../pages/vehicles/VehicleEdit";
import VehicleDetail from "../pages/vehicles/VehicleDetail";

import ProtectedRoute from "./ProtectedRoute";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<Dashboard />} />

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

          <Route path="parts" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><PartList /></RoleRoute>}/>
          <Route path="parts/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><PartCreate /></RoleRoute>} />
          <Route path="parts/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><PartEdit /></RoleRoute>} />

          <Route path="repair-orders" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderList /></RoleRoute>}/>
          <Route path="repair-orders/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderCreate /></RoleRoute>} />
          <Route path="repair-orders/edit/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderEdit /></RoleRoute>} />
          <Route path="repair-orders/detail/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF","TECHNICIAN"]}><RepairOrderDetail /></RoleRoute>} />

          <Route path="invoices" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><InvoiceList /></RoleRoute>} />
          <Route path="invoices/create" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><InvoiceCreate /></RoleRoute>} />
          <Route path="invoices/:id" element={<RoleRoute roles={["ADMIN","MANAGER","STAFF"]}><InvoiceDetail /></RoleRoute>} />

          <Route path="users" element={<RoleRoute roles={["ADMIN"]}><UserList /></RoleRoute>}/>
          <Route path="users/create" element={<RoleRoute roles={["ADMIN"]}><UserCreate /></RoleRoute>} />
          <Route path="users/edit/:id" element={<RoleRoute roles={["ADMIN"]}><UserEdit /></RoleRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
