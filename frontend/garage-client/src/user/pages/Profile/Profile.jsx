import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import userService from "../../../shared/services/userService";
import roleService from "../../../shared/services/roleService";
import vehicleService from "../../../shared/services/vehicleService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import customerService from "../../../shared/services/customerService";
import appointmentService from "../../../shared/services/appointmentService";
import repairOrderService from "../../../shared/services/repairOrderService";
import repairOrderServiceDetailService from "../../../shared/services/repairOrderServiceDetailService";
import repairOrderPartService from "../../../shared/services/repairOrderPartService";
import invoiceService from "../../../shared/services/invoiceService";
import VehicleCard from "../../components/VehicleCard";
import { useToast } from "../../../shared/components/common/Toast";

function Profile() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const [searchParams] = useSearchParams();

  // Tab State — "info" | "vehicles" | "password" | "appointments" | "repair"
  const [activeTab, setActiveTab] = useState("info");

  // Appointments tab state
  const [appointments, setAppointments] = useState([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  // Repair tracking tab state
  const [repairOrders, setRepairOrders] = useState([]);
  const [loadingRepairs, setLoadingRepairs] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam && ["info", "vehicles", "password", "appointments", "repair"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    const actionParam = searchParams.get("action");
    if (actionParam === "register") {
      setShowAddForm(true);
    }
  }, [searchParams]);

  // Profile Form State
  const [loading, setLoading] = useState(user && user.id ? true : false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    username: user?.username || "",
    email: user?.email || "",
    roleId: "",
    phone: user?.phone || "",
    address: user?.address || ""
  });

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [submittingPassword, setSubmittingPassword] = useState(false);

  // Vehicles Tab State
  const [vehicles, setVehicles] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submittingVehicle, setSubmittingVehicle] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({
    licensePlate: "",
    brandId: "",
    model: "",
    year: new Date().getFullYear(),
    chassisNumber: ""
  });

  // Load Profile Information
  const loadProfile = async () => {
    setLoading(true);
    try {
      let userId = user?.id;

      if (!userId && user?.username) {
        // Resolve user ID if missing in session storage (from previous legacy logins)
        const allUsersRes = await userService.getAll().catch(() => ({ data: { data: [] } }));
        const allUsers = allUsersRes.data?.data || [];
        const match = allUsers.find(u => u.username === user.username);
        if (match) {
          userId = match.id;
          const updatedUser = { ...user, id: userId };
          sessionStorage.setItem("user", JSON.stringify(updatedUser));
        }
      }

      if (!userId) {
        showToast("Lỗi", "Không xác định được danh tính tài khoản.", "error");
        setLoading(false);
        return;
      }

      const [userRes, rolesRes] = await Promise.all([
        userService.getById(userId),
        roleService.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      const userData = userRes.data.data;
      const allRoles = rolesRes.data.data || [];
      const currentRole = allRoles.find((r) => r.name === userData.role);

      setForm({
        fullName: userData.fullName || "",
        username: userData.username || "",
        email: userData.email || "",
        roleId: currentRole?.id || "",
        phone: userData.phone || "",
        address: userData.address || ""
      });
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải thông tin tài khoản.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Load Customer's Vehicles
  const loadVehicles = async () => {
    setLoadingVehicles(true);
    try {
      // Find customerId first
      let customerId = user?.customerId;
      
      const [vehicleRes, brandRes] = await Promise.all([
        vehicleService.getAll().catch(() => ({ data: { data: [] } })),
        vehicleBrandService.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      setBrands(brandRes.data?.data || []);
      const allVehicles = vehicleRes.data?.data || [];

      if (!customerId && user) {
        // Try matching by email or name if customerId is missing
        const custRes = await customerService.getAll().catch(() => ({ data: { data: [] } }));
        const allCusts = custRes.data?.data || [];
        const match = allCusts.find(c => 
          c.fullName?.toLowerCase() === user.fullName?.toLowerCase() ||
          c.email?.toLowerCase() === user.email?.toLowerCase()
        );
        if (match) {
          customerId = match.id;
          const updatedUser = { ...user, customerId };
          sessionStorage.setItem("user", JSON.stringify(updatedUser));
        }
      }

      if (customerId) {
        const filtered = allVehicles.filter(v => v.customerId === customerId);
        setVehicles(filtered);
      } else {
        setVehicles([]);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải danh sách xe cá nhân.", "error");
    } finally {
      setLoadingVehicles(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, []);

  useEffect(() => {
    if (activeTab === "vehicles" && user) {
      loadVehicles();
    }
    if (activeTab === "appointments" && user) {
      loadAppointments();
    }
    if (activeTab === "repair" && user) {
      loadRepairOrders();
    }
  }, [activeTab]);

  // Load Appointments for profile tab
  const loadAppointments = async () => {
    setLoadingAppointments(true);
    try {
      const appRes = await appointmentService.getAll().catch(() => ({ data: { data: [] } }));
      const allAppointments = appRes?.data?.data || [];

      let filtered = [];
      if (user) {
        const vehicleRes = await vehicleService.getAll().catch(() => ({ data: { data: [] } }));
        const allVehicles = vehicleRes?.data?.data || [];
        const myVehicles = allVehicles.filter(v => v.customerId === user.customerId);
        const myVehicleIds = myVehicles.map(v => v.id);
        filtered = allAppointments.filter(app =>
          myVehicleIds.includes(app.vehicleId) ||
          (user.phone && app.phone === user.phone) ||
          (user.fullName && app.customerName === user.fullName)
        );
      }
      filtered.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));
      setAppointments(filtered);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải danh sách lịch hẹn.", "error");
    } finally {
      setLoadingAppointments(false);
    }
  };

  // Load Repair Orders for profile tab
  const loadRepairOrders = async () => {
    setLoadingRepairs(true);
    try {
      const [ordersRes, invoicesRes] = await Promise.all([
        repairOrderService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        invoiceService.getAll().catch(() => ({ data: { data: [] } }))
      ]);
      const allOrders = ordersRes.data.data || [];
      const allInvoices = invoicesRes.data.data || [];

      let myOrders = [];
      if (user && user.customerId) {
        const vehicleRes = await vehicleService.getAll().catch(() => ({ data: { data: [] } }));
        const allVehicles = vehicleRes?.data?.data || [];
        const myVehicles = allVehicles.filter(v => v.customerId === user.customerId);
        const myVehicleIds = myVehicles.map(v => v.id);
        myOrders = allOrders.filter(o => myVehicleIds.includes(o.vehicleId));
      }
      
      const myOrdersWithInvoices = myOrders.map(order => {
        const inv = allInvoices.find(invoice => Number(invoice.repairOrderId) === Number(order.id));
        return {
          ...order,
          invoice: inv
        };
      });

      myOrdersWithInvoices.sort((a, b) => b.id - a.id);
      setRepairOrders(myOrdersWithInvoices);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải danh sách phiếu sửa chữa.", "error");
    } finally {
      setLoadingRepairs(false);
    }
  };


  const handleInputChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordInputChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value
    });
  };

  const handleVehicleInputChange = (e) => {
    setVehicleForm({
      ...vehicleForm,
      [e.target.name]: e.target.value
    });
  };

  // Submit Profile Changes
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      showToast("Lỗi", "Vui lòng điền họ tên và email.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        roleId: form.roleId ? Number(form.roleId) : undefined,
        phone: form.phone ? form.phone.trim() : "",
        address: form.address ? form.address.trim() : ""
      };

      await userService.update(user.id, payload);
      
      const updatedUser = { ...user, fullName: payload.fullName, email: payload.email, username: payload.username };
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
      
      showToast("Thành công", "Đã cập nhật thông tin tài khoản thành công.", "success");
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật hồ sơ của bạn.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Password Change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      showToast("Lỗi", "Vui lòng nhập đầy đủ thông tin mật khẩu.", "error");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showToast("Lỗi", "Mật khẩu mới và xác nhận mật khẩu không khớp.", "error");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      showToast("Lỗi", "Mật khẩu mới phải có ít nhất 6 ký tự.", "error");
      return;
    }

    setSubmittingPassword(true);
    try {
      await userService.changePassword(user.id, {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      showToast("Thành công", "Đã thay đổi mật khẩu thành công.", "success");
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể đổi mật khẩu. Vui lòng kiểm tra lại mật khẩu cũ.", "error");
    } finally {
      setSubmittingPassword(false);
    }
  };

  // Submit Vehicle Registration
  const handleVehicleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleForm.licensePlate || !vehicleForm.brandId || !vehicleForm.model) {
      showToast("Lỗi", "Vui lòng nhập đầy đủ biển số, hãng xe và mẫu xe.", "error");
      return;
    }

    setSubmittingVehicle(true);
    try {
      let customerId = user?.customerId;
      
      if (!customerId) {
        const custRes = await customerService.getAll().catch(() => ({ data: { data: [] } }));
        const allCusts = custRes.data?.data || [];
        const match = allCusts.find(c => 
          c.fullName?.toLowerCase() === user?.fullName?.toLowerCase() ||
          c.email?.toLowerCase() === user?.email?.toLowerCase()
        );

        if (match) {
          customerId = match.id;
        } else {
          const newCust = await customerService.create({
            fullName: user?.fullName || "Khách hàng",
            phone: "0900000000",
            email: user?.email || "email@client.com",
            address: "Giao dịch trực tuyến"
          });
          customerId = newCust.data?.data?.id;
        }

        const updatedUser = { ...user, customerId };
        sessionStorage.setItem("user", JSON.stringify(updatedUser));
      }

      await vehicleService.create({
        licensePlate: vehicleForm.licensePlate.trim().toUpperCase(),
        brandId: Number(vehicleForm.brandId),
        model: vehicleForm.model,
        year: Number(vehicleForm.year),
        chassisNumber: vehicleForm.chassisNumber || `CH-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        customerId: customerId
      });

      showToast("Thành công", "Đã thêm phương tiện của bạn thành công.", "success");
      setShowAddForm(false);
      setVehicleForm({
        licensePlate: "",
        brandId: "",
        model: "",
        year: new Date().getFullYear(),
        chassisNumber: ""
      });
      loadVehicles();
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể đăng ký xe. Biển số xe có thể đã tồn tại.", "error");
    } finally {
      setSubmittingVehicle(false);
    }
  };

  if (!user) {
    return (
      <div className="portal-container profile-unauthorized">
        <div className="unauth-card">
          <h3>Vui lòng đăng nhập</h3>
          <p>Đăng nhập tài khoản của bạn để xem và chỉnh sửa thông tin cá nhân.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Hồ Sơ Cá Nhân</h1>
          <p>Quản lý tài khoản, danh sách xe và mật khẩu cá nhân tại GMS</p>
        </div>
      </div>

      <div className="portal-container profile-container">
        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải thông tin tài khoản...</p>
          </div>
        ) : (
          <div className="profile-workspace-card">
            <div className="profile-sidebar-brand">
              <div className="profile-avatar-large">
                {form.fullName ? form.fullName.split(" ").filter(Boolean).slice(0,2).map(w => w[0]).join("").toUpperCase() : "U"}
              </div>
              <h3>{form.fullName || user.username}</h3>
              <span className="badge-role-user">{user.role || "CUSTOMER"}</span>

              <div className="profile-menu-tabs">
                <button 
                  type="button"
                  className={`profile-menu-tab-btn ${activeTab === "info" ? "active" : ""}`}
                  onClick={() => setActiveTab("info")}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  Thông tin cá nhân
                </button>
                <button 
                  type="button"
                  className={`profile-menu-tab-btn ${activeTab === "vehicles" ? "active" : ""}`}
                  onClick={() => setActiveTab("vehicles")}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                  Xe của tôi
                </button>

                <div className="profile-menu-divider">Lịch & Sửa chữa</div>

                <button 
                  type="button"
                  className={`profile-menu-tab-btn ${activeTab === "appointments" ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab("appointments");
                    if (!appointments.length) loadAppointments();
                  }}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  Lịch hẹn của tôi
                </button>
                <button 
                  type="button"
                  className={`profile-menu-tab-btn ${activeTab === "repair" ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab("repair");
                    if (!repairOrders.length) loadRepairOrders();
                  }}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                  Lịch sử sửa chữa
                </button>

                <div className="profile-menu-divider">Tài khoản</div>

                <button 
                  type="button"
                  className={`profile-menu-tab-btn ${activeTab === "password" ? "active" : ""}`}
                  onClick={() => setActiveTab("password")}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Đổi mật khẩu
                </button>
              </div>
            </div>

            <div className="profile-details-content">
              {/* Tab 1: Info Form */}
              {activeTab === "info" && (
                <form onSubmit={handleSubmit} className="profile-details-form">
                  <h3>Thông tin cá nhân</h3>
                  
                  <div className="profile-form-grid">
                    <div className="field">
                      <label>Họ và tên *</label>
                      <input
                        type="text"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleInputChange}
                        required
                        placeholder="Nhập họ và tên"
                      />
                    </div>

                    <div className="field">
                      <label>Số điện thoại</label>
                      <input
                        type="text"
                        name="phone"
                        value={form.phone}
                        onChange={handleInputChange}
                        placeholder="Nhập số điện thoại (ví dụ: 0912345678)"
                      />
                    </div>

                    <div className="field">
                      <label>Địa chỉ</label>
                      <input
                        type="text"
                        name="address"
                        value={form.address}
                        onChange={handleInputChange}
                        placeholder="Nhập địa chỉ của bạn"
                      />
                    </div>

                    <div className="field">
                      <label>Địa chỉ Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleInputChange}
                        required
                        placeholder="vi-du@domain.com"
                      />
                    </div>

                    <div className="field">
                      <label>Tên đăng nhập (Username)</label>
                      <input
                        type="text"
                        name="username"
                        value={form.username}
                        onChange={handleInputChange}
                        required
                        disabled
                      />
                      <span className="input-helper">Tên đăng nhập hệ thống cố định</span>
                    </div>
                  </div>

                  <div className="profile-form-actions">
                    <button type="submit" className="btn-update-profile" disabled={submitting}>
                      {submitting ? "Đang lưu thay đổi..." : "Cập nhật hồ sơ"}
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 2: Vehicles Tab */}
              {activeTab === "vehicles" && (
                <div className="profile-details-form">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid var(--border)", paddingBottom: "10px" }}>
                    <h3 style={{ margin: 0, border: "none", padding: 0 }}>Danh sách xe của tôi</h3>
                    <button 
                      type="button" 
                      onClick={() => setShowAddForm(!showAddForm)} 
                      className="btn-toggle-add-vehicle"
                    >
                      {showAddForm ? "Hủy" : "+ Đăng ký xe mới"}
                    </button>
                  </div>

                  {showAddForm && (
                    <form onSubmit={handleVehicleSubmit} className="vehicle-register-subform">
                      <h4 style={{ margin: "0 0 16px 0", color: "var(--text-main)", fontSize: "14px" }}>Đăng ký phương tiện mới</h4>
                      <div className="vehicle-form-grid">
                        <div className="field">
                          <label>Biển số xe *</label>
                          <input type="text" name="licensePlate" value={vehicleForm.licensePlate} onChange={handleVehicleInputChange} required placeholder="Ví dụ: 30A-12345" />
                        </div>
                        <div className="field">
                          <label>Hãng xe *</label>
                          <select name="brandId" value={vehicleForm.brandId} onChange={handleVehicleInputChange} required className="form-select-input">
                            <option value="">-- Chọn hãng xe --</option>
                            {brands.map(b => (
                              <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="field">
                          <label>Mẫu xe (Model) *</label>
                          <input type="text" name="model" value={vehicleForm.model} onChange={handleVehicleInputChange} required placeholder="Ví dụ: Camry, Accent..." />
                        </div>
                        <div className="field">
                          <label>Năm sản xuất</label>
                          <input type="number" name="year" value={vehicleForm.year} onChange={handleVehicleInputChange} />
                        </div>
                      </div>
                      <button type="submit" className="btn-save-vehicle-sub" disabled={submittingVehicle}>
                        {submittingVehicle ? "Đang lưu..." : "Đăng ký xe"}
                      </button>
                    </form>
                  )}

                  {loadingVehicles ? (
                    <div className="loader-container">
                      <div className="loader-spinner"></div>
                      <p>Đang tải danh sách xe của bạn...</p>
                    </div>
                  ) : vehicles.length === 0 ? (
                    <div className="empty-vehicles-box">
                      <svg viewBox="0 0 24 24" width="40" height="40" stroke="currentColor" strokeWidth="1.5" fill="none">
                        <rect x="1" y="3" width="15" height="13" rx="2"/>
                        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
                        <circle cx="5.5" cy="18.5" r="2.5"/>
                        <circle cx="18.5" cy="18.5" r="2.5"/>
                      </svg>
                      <p>Bạn chưa đăng ký xe nào trên hệ thống.</p>
                    </div>
                  ) : (
                    <div className="profile-vehicles-grid">
                      {vehicles.map((v) => (
                        <VehicleCard key={v.id} vehicle={v} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Password Form */}
              {activeTab === "password" && (
                <form onSubmit={handlePasswordSubmit} className="profile-details-form">
                  <h3>Đổi mật khẩu tài khoản</h3>
                  
                  <div className="profile-form-grid">
                    <div className="field">
                      <label>Mật khẩu cũ *</label>
                      <input
                        type="password"
                        name="oldPassword"
                        value={passwordForm.oldPassword}
                        onChange={handlePasswordInputChange}
                        required
                        placeholder="Nhập mật khẩu cũ"
                      />
                    </div>

                    <div className="field">
                      <label>Mật khẩu mới *</label>
                      <input
                        type="password"
                        name="newPassword"
                        value={passwordForm.newPassword}
                        onChange={handlePasswordInputChange}
                        required
                        placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                      />
                    </div>

                    <div className="field">
                      <label>Xác nhận mật khẩu mới *</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={passwordForm.confirmPassword}
                        onChange={handlePasswordInputChange}
                        required
                        placeholder="Nhập lại mật khẩu mới"
                      />
                    </div>
                  </div>

                  <div className="profile-form-actions">
                    <button type="submit" className="btn-update-profile" disabled={submittingPassword}>
                      {submittingPassword ? "Đang cập nhật..." : "Đổi mật khẩu"}
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 4: Appointments */}
              {activeTab === "appointments" && (
                <div className="profile-details-form">
                  <h3>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    Lịch hẹn của tôi
                  </h3>
                  {loadingAppointments ? (
                    <div className="loader-container">
                      <div className="loader-spinner"></div>
                      <p>Đang tải danh sách lịch hẹn...</p>
                    </div>
                  ) : appointments.length === 0 ? (
                    <div className="profile-empty-state">
                      <svg viewBox="0 0 24 24" width="40" height="40" stroke="currentColor" strokeWidth="1.5" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <p>Bạn chưa có lịch hẹn nào.</p>
                      <button className="btn-goto-action" onClick={() => navigate("/booking")}>Đặt lịch hẹn ngay</button>
                    </div>
                  ) : (
                    <div className="profile-appt-list">
                      {appointments.map(app => {
                        const statusMap = {
                          PENDING: { label: "Chờ duyệt", cls: "appt-badge-warning" },
                          CONFIRMED: { label: "Đã xác nhận", cls: "appt-badge-success" },
                          CANCELLED: { label: "Đã hủy", cls: "appt-badge-error" },
                          DONE: { label: "Hoàn thành", cls: "appt-badge-success" },
                        };
                        const st = statusMap[app.status] || { label: app.status, cls: "appt-badge-warning" };
                        return (
                          <div key={app.id} className="profile-appt-card">
                            <div className="appt-card-left">
                              <div className="appt-id">Phiếu #{app.id}</div>
                              <div className="appt-plate">{app.licensePlate || "—"}</div>
                              <div className="appt-date">
                                <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                {app.appointmentDate ? new Date(app.appointmentDate).toLocaleString("vi-VN") : "—"}
                              </div>
                              {app.note && <div className="appt-note">📝 {app.note}</div>}
                            </div>
                            <div className="appt-card-right">
                              <span className={`appt-badge ${st.cls}`}>{st.label}</span>
                              <button className="btn-appt-detail" onClick={() => navigate(`/appointment-tracking?q=${app.id}`)}>
                                Xem chi tiết
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 5: Repair Orders */}
              {activeTab === "repair" && (
                <div className="profile-details-form">
                  <h3>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                    Lịch sử sửa chữa
                  </h3>
                  {loadingRepairs ? (
                    <div className="loader-container">
                      <div className="loader-spinner"></div>
                      <p>Đang tải lịch sử sửa chữa...</p>
                    </div>
                  ) : repairOrders.length === 0 ? (
                    <div className="profile-empty-state">
                      <svg viewBox="0 0 24 24" width="40" height="40" stroke="currentColor" strokeWidth="1.5" fill="none"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                      <p>Chưa có phiếu sửa chữa nào.</p>
                      <button className="btn-goto-action" onClick={() => navigate("/repair-tracking")}>Theo dõi sửa chữa</button>
                    </div>
                  ) : (
                    <div className="profile-appt-list">
                      {repairOrders.map(order => {
                        const statusMap = {
                          PENDING: { label: "Chờ tiếp nhận", cls: "appt-badge-warning" },
                          WAITING: { label: "Chờ sửa chữa", cls: "appt-badge-warning" },
                          PROCESSING: { label: "Đang sửa chữa", cls: "appt-badge-info" },
                          DONE: { label: "Đã sửa xong", cls: "appt-badge-success" },
                          COMPLETED: { label: "Hoàn tất", cls: "appt-badge-success" },
                          PAID: { label: "Đã thanh toán", cls: "appt-badge-success" },
                          CANCELLED: { label: "Đã hủy", cls: "appt-badge-error" },
                        };
                        const isPaid = order.invoice?.status === "PAID";
                        const st = isPaid 
                          ? { label: "Đã thanh toán", cls: "appt-badge-success" } 
                          : statusMap[order.status] || { label: order.status, cls: "appt-badge-warning" };
                        return (
                          <div key={order.id} className="profile-appt-card">
                            <div className="appt-card-left">
                              <div className="appt-id">Phiếu #{order.id}</div>
                              <div className="appt-plate">{order.licensePlate || "—"}</div>
                              <div className="appt-date">
                                <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                {order.createdDate ? new Date(order.createdDate).toLocaleDateString("vi-VN") : "—"}
                              </div>
                              {order.staffName && <div className="appt-note">🔧 KTV: {order.staffName}</div>}
                            </div>
                            <div className="appt-card-right">
                              <span className={`appt-badge ${st.cls}`}>{st.label}</span>
                              <button className="btn-appt-detail" onClick={() => navigate(`/repair-tracking?plate=${order.licensePlate || ""}`)}>
                                Xem chi tiết
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .profile-portal-page {
          background: #0b0d10;
          padding-bottom: 80px;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
          color: #ffffff;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #10141e 0%, #07090e 100%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding: 52px 24px;
          text-align: center;
          position: relative;
        }
        .page-header-banner::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 80px;
          height: 2px;
          background: var(--primary);
        }
        .banner-content h1 {
          font-size: 30px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin: 0 0 10px 0;
        }
        .banner-content p {
          color: #8c96a3;
          font-size: 14px;
          margin: 0;
        }
        .profile-container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 40px 24px 0 24px;
        }
        .profile-workspace-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          display: grid;
          grid-template-columns: 260px 1fr;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
        }
        @media (max-width: 768px) {
          .profile-workspace-card {
            grid-template-columns: 1fr;
          }
        }
        .profile-sidebar-brand {
          background: rgba(255, 255, 255, 0.02);
          border-right: 1px solid rgba(255, 255, 255, 0.06);
          padding: 36px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          text-align: center;
        }
        @media (max-width: 768px) {
          .profile-sidebar-brand {
            border-right: none;
            border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          }
        }
        .profile-avatar-large {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff8c3a, #ff5500);
          color: #fff;
          font-size: 28px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgba(255, 85, 0, 0.3);
          margin-bottom: 6px;
        }
        .profile-sidebar-brand h3 {
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }
        .badge-role-user {
          display: inline-block;
          font-size: 10px;
          font-weight: 700;
          color: #ff8c3a;
          background: rgba(255, 140, 58, 0.1);
          border: 1px solid rgba(255, 140, 58, 0.25);
          padding: 3px 10px;
          border-radius: 9999px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          margin-bottom: 14px;
        }
        .profile-menu-tabs {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .profile-menu-tab-btn {
          width: 100%;
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          color: #8c96a3;
          font-size: 13px;
          font-weight: 600;
          border-radius: var(--radius-md);
          cursor: pointer;
          text-align: left;
          transition: all 0.2s ease;
        }
        .profile-menu-tab-btn:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
        }
        .profile-menu-tab-btn.active {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.25);
        }
        .profile-menu-divider {
          font-size: 10px;
          font-weight: 700;
          color: #374151;
          text-transform: uppercase;
          letter-spacing: 1px;
          padding: 12px 14px 4px;
        }
        .profile-empty-state {
          text-align: center;
          padding: 50px 24px;
          border: 1.5px dashed rgba(255, 255, 255, 0.07);
          border-radius: 12px;
          color: #4b5563;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
        }
        .profile-empty-state svg {
          color: #374151;
        }
        .profile-empty-state p {
          font-size: 14px;
          color: #6b7280;
          margin: 0;
        }
        .btn-goto-action {
          background: rgba(255, 140, 58, 0.1);
          color: #ff8c3a;
          border: 1px solid rgba(255, 140, 58, 0.25);
          padding: 9px 20px;
          font-size: 13px;
          font-weight: 700;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-goto-action:hover {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.25);
        }
        .profile-appt-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .profile-appt-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          padding: 16px 20px;
          transition: all 0.2s ease;
          gap: 16px;
        }
        .profile-appt-card:hover {
          border-color: rgba(255, 140, 58, 0.2);
          background: rgba(255, 140, 58, 0.03);
        }
        .appt-card-left {
          display: flex;
          flex-direction: column;
          gap: 5px;
          flex: 1;
          min-width: 0;
        }
        .appt-id {
          font-size: 13px;
          font-weight: 700;
          color: #ff8c3a;
        }
        .appt-plate {
          font-size: 15px;
          font-weight: 800;
          color: #ffffff;
          font-family: 'Courier New', monospace;
          letter-spacing: 1px;
        }
        .appt-date {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: #6b7280;
        }
        .appt-note {
          font-size: 12px;
          color: #8c96a3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .appt-card-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
          flex-shrink: 0;
        }
        .appt-badge {
          font-size: 10px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 9999px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }
        .appt-badge-success {
          background: rgba(34, 197, 94, 0.1);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.2);
        }
        .appt-badge-warning {
          background: rgba(251, 191, 36, 0.1);
          color: #fbbf24;
          border: 1px solid rgba(251, 191, 36, 0.2);
        }
        .appt-badge-info {
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }
        .appt-badge-error {
          background: rgba(239, 68, 68, 0.1);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.2);
        }
        .btn-appt-detail {
          background: transparent;
          color: #ff8c3a;
          border: 1px solid rgba(255, 140, 58, 0.25);
          padding: 6px 14px;
          font-size: 12px;
          font-weight: 600;
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .btn-appt-detail:hover {
          background: rgba(255, 140, 58, 0.1);
          border-color: #ff8c3a;
        }
        .profile-details-content {
          min-height: 420px;
        }
        .profile-details-form {
          padding: 36px 40px;
        }
        .profile-details-form h3 {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 24px;
          text-transform: uppercase;
          letter-spacing: 1px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          padding-bottom: 12px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .profile-form-grid {
          display: flex;
          flex-direction: column;
          gap: 18px;
          margin-bottom: 28px;
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .field label {
          font-size: 12.5px;
          font-weight: 600;
          color: #94a3b8;
          letter-spacing: 0.2px;
        }
        .field input, .field select, .field textarea, .form-select-input {
          padding: 10px 14px;
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: rgba(255, 255, 255, 0.04);
          color: #ffffff;
          transition: all 0.2s ease;
        }
        .field input::placeholder {
          color: #4b5563;
        }
        .field input:focus, .field select:focus, .field textarea:focus, .form-select-input:focus {
          border-color: #ff8c3a;
          background: rgba(255, 140, 58, 0.05);
          box-shadow: 0 0 0 3px rgba(255, 85, 0, 0.1);
        }
        .field input:disabled {
          background: rgba(255, 255, 255, 0.02);
          color: #4b5563;
          cursor: not-allowed;
          border-color: rgba(255, 255, 255, 0.04);
        }
        .field select option {
          background: #1e2536;
          color: #ffffff;
        }
        .input-helper {
          font-size: 11px;
          color: #4b5563;
        }
        .profile-form-actions {
          padding-top: 4px;
        }
        .btn-update-profile {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          padding: 12px 32px;
          font-weight: 700;
          font-size: 14px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.2);
        }
        .btn-update-profile:hover {
          box-shadow: 0 6px 20px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
        }
        .btn-update-profile:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        .btn-toggle-add-vehicle {
          background: rgba(255, 140, 58, 0.1);
          color: #ff8c3a;
          border: 1px solid rgba(255, 140, 58, 0.25);
          padding: 7px 16px;
          font-size: 12.5px;
          font-weight: 700;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-toggle-add-vehicle:hover {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.25);
        }
        .vehicle-register-subform {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: var(--radius-lg);
          padding: 24px;
          margin-bottom: 28px;
        }
        .vehicle-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }
        @media (max-width: 576px) {
          .vehicle-form-grid {
            grid-template-columns: 1fr;
          }
        }
        .btn-save-vehicle-sub {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          padding: 10px 24px;
          font-weight: 700;
          font-size: 13px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.2);
        }
        .btn-save-vehicle-sub:hover {
          box-shadow: 0 6px 18px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
        }
        .btn-save-vehicle-sub:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        .empty-vehicles-box {
          text-align: center;
          padding: 50px 24px;
          border: 1.5px dashed rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          color: #4b5563;
        }
        .empty-vehicles-box svg {
          margin-bottom: 14px;
          color: #374151;
        }
        .empty-vehicles-box p {
          font-size: 13.5px;
          margin: 0;
          color: #6b7280;
        }
        .profile-vehicles-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 18px;
        }
        .profile-unauthorized {
          text-align: center;
          padding: 100px 24px;
        }
        .unauth-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          padding: 40px;
          border-radius: var(--radius-xl);
          max-width: 500px;
          margin: 0 auto;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
        }
        .unauth-card h3 {
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 12px;
        }
        .unauth-card p {
          color: #8c96a3;
          font-size: 14px;
        }
        .loader-container {
          text-align: center;
          padding: 80px 0;
          color: #8c96a3;
        }
        .loader-spinner {
          width: 38px;
          height: 38px;
          border: 3px solid rgba(255, 255, 255, 0.08);
          border-top-color: #ff8c3a;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Profile;


