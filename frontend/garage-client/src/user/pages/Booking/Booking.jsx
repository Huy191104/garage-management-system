import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import vehicleService from "../../../shared/services/vehicleService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import repairServiceService from "../../../shared/services/repairServiceService";
import userService from "../../../shared/services/userService";
import customerService from "../../../shared/services/customerService";
import repairOrderService from "../../../shared/services/repairOrderService";
import { useToast } from "../../../shared/components/common/Toast";

function Booking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialServiceId = searchParams.get("serviceId");
  const initialDate = searchParams.get("date");
  const initialTime = searchParams.get("time");
  const { showToast } = useToast();

  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const initialBookingDate = (initialDate && initialTime) ? `${initialDate}T${initialTime}` : "";
  const initialNote = "";

  // Load options state
  const [brands, setBrands] = useState([]);
  const [services, setServices] = useState([]);
  const fallbackServices = [
    { id: "1", serviceName: "Bảo dưỡng định kỳ", price: 500000 },
    { id: "2", serviceName: "Sửa chữa động cơ", price: 1500000 },
    { id: "3", serviceName: "Lốp xe", price: 800000 },
    { id: "4", serviceName: "Thay dầu nhớt", price: 350000 },
    { id: "5", serviceName: "Hệ thống phanh", price: 450000 },
    { id: "6", serviceName: "Điều hòa", price: 600000 }
  ];
  const displayServices = services.length > 0 ? services : fallbackServices;
  const [technicians, setTechnicians] = useState([]);
  const [myVehicles, setMyVehicles] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Form State
  const [isNewVehicle, setIsNewVehicle] = useState(true);
  const [selectedVehicleId, setSelectedVehicleId] = useState("");

  const [form, setForm] = useState({
    // Customer Info
    fullName: user?.fullName || "",
    phone: "",
    email: user?.email || "",
    // Vehicle Info
    licensePlate: "",
    brandId: "",
    model: "",
    year: new Date().getFullYear(),
    chassisNumber: "",
    // Booking details
    serviceId: initialServiceId || "",
    technicianId: "",
    bookingDate: initialBookingDate,
    note: initialNote
  });

  const loadOptions = async () => {
    setLoadingOptions(true);
    try {
      const isAdminOrStaff = user && ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"].includes(user.role);
      const [brandRes, serviceRes, userRes] = await Promise.all([
        vehicleBrandService.getAll().catch(() => ({ data: { data: [] } })),
        repairServiceService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        isAdminOrStaff 
          ? userService.getAll().catch(() => ({ data: { data: [] } })) 
          : Promise.resolve({ data: { data: [] } })
      ]);

      const brandList = brandRes?.data?.data || [];
      const serviceList = serviceRes?.data?.data || [];
      const techList = (userRes?.data?.data || []).filter(u => u.role === "TECHNICIAN");

      setBrands(brandList);
      setServices(serviceList);
      setTechnicians(techList);

      // Auto pick first tech if available
      if (techList.length > 0) {
        setForm(prev => ({ ...prev, technicianId: techList[0].id }));
      }

      // If logged in, load matching vehicles
      if (user) {
        const vehicleRes = await vehicleService.getAll().catch(() => ({ data: { data: [] } }));
        const allVehicles = vehicleRes?.data?.data || [];
        
        // Find vehicles belonging to the customer
        const filteredVehicles = allVehicles.filter(v => 
          v.customerId === user.customerId
        );

        setMyVehicles(filteredVehicles);
        if (filteredVehicles.length > 0) {
          setIsNewVehicle(false);
          setSelectedVehicleId(filteredVehicles[0].id);
        }
      }
    } catch (err) {
      console.error("Lỗi khi tải thông tin cấu hình:", err);
    } finally {
      setLoadingOptions(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOptions();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.bookingDate) {
      showToast("Lỗi", "Vui lòng chọn ngày giờ đặt lịch hẹn.", "error");
      return;
    }

    setSubmitting(true);
    try {
      let vehicleId = null;

      if (!isNewVehicle) {
        vehicleId = Number(selectedVehicleId);
      } else {
        // Create new Customer & Vehicle on the fly to simulate realistic workflow
        // 1. Check/Create Customer
        let customerId = user?.customerId;
        if (!customerId) {
          // Find customer by phone or create new one
          const custRes = await customerService.getAll({ keyword: form.phone }).catch(() => ({ data: { data: [] } }));
          const existingCusts = custRes?.data?.data || [];
          
          if (existingCusts.length > 0) {
            customerId = existingCusts[0].id;
          } else {
            const newCustRes = await customerService.create({
              fullName: form.fullName,
              phone: form.phone,
              email: form.email,
              address: "Khách hàng trực tuyến"
            });
            customerId = newCustRes.data.data.id;
          }
        }

        // 2. Create Vehicle
        const newVehicleRes = await vehicleService.create({
          licensePlate: form.licensePlate.trim().toUpperCase(),
          brandId: Number(form.brandId),
          model: form.model,
          year: Number(form.year),
          chassisNumber: form.chassisNumber || `CH-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          customerId: customerId
        });
        
        vehicleId = newVehicleRes.data.data.id;
      }

      // 3. Create Repair Order
      const expected = new Date(new Date(form.bookingDate).getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16); // Expected 2 hours later
      
      const roRes = await repairOrderService.create({
        vehicleId: vehicleId,
        staffId: Number(form.technicianId || technicians[0]?.id),
        createdDate: form.bookingDate,
        expectedDate: expected,
        status: "PENDING",
        note: `[ĐẶT LỊCH TRỰC TUYẾN] Dịch vụ yêu cầu: ${
          services.find(s => String(s.id) === String(form.serviceId))?.serviceName || "Chưa chọn"
        }. Ghi chú: ${form.note}`
      });

      setBookingSuccess(roRes.data.data);
      showToast("Thành công", "Đã đặt lịch hẹn sửa chữa thành công!", "success");
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Đặt lịch hẹn thất bại. Vui lòng kiểm tra lại thông tin.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingOptions) {
    return (
      <div className="booking-loader">
        <div className="spinner"></div>
        <p>Đang chuẩn bị hệ thống đặt lịch...</p>
      </div>
    );
  }

  if (bookingSuccess) {
    return (
      <div className="portal-container booking-success-page">
        <div className="success-card">
          <div className="success-icon">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2.5" fill="none">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <h2>Đặt Lịch Hẹn Thành Công!</h2>
          <p className="success-desc">Cảm ơn bạn đã lựa chọn GMS Garage. Yêu cầu của bạn đã được ghi nhận vào hệ thống.</p>
          
          <div className="booking-details-box">
            <div className="detail-item">
              <span>Mã phiếu hẹn:</span>
              <strong>#{bookingSuccess.id}</strong>
            </div>
            <div className="detail-item">
              <span>Thời gian hẹn:</span>
              <strong>{new Date(bookingSuccess.createdDate).toLocaleString("vi-VN")}</strong>
            </div>
            <div className="detail-item">
              <span>Trạng thái:</span>
              <span className="badge warning">ĐANG CHỜ DUYỆT</span>
            </div>
          </div>

          <div className="success-actions">
            <button onClick={() => navigate(`/repair-tracking?plate=${bookingSuccess.licensePlate || ""}`)} className="btn-success-primary">
              Theo dõi tiến độ sửa chữa
            </button>
            <button onClick={() => setBookingSuccess(null)} className="btn-success-secondary">
              Đặt lịch hẹn mới
            </button>
          </div>
        </div>

        <style>{`
          .booking-success-page {
            max-width: 600px;
            margin: 60px auto;
            padding: 0 24px;
            font-family: 'Inter', sans-serif;
          }
          .success-card {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: var(--radius-xl);
            padding: 40px;
            text-align: center;
            box-shadow: var(--shadow-lg);
          }
          .success-icon {
            width: 80px;
            height: 80px;
            background: var(--success-light);
            color: var(--success);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px auto;
          }
          .success-card h2 {
            font-size: 24px;
            font-weight: 800;
            color: var(--text-main);
            margin-bottom: 12px;
          }
          .success-desc {
            color: var(--text-secondary);
            font-size: 14px;
            margin-bottom: 30px;
          }
          .booking-details-box {
            background: var(--bg-subtle);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            padding: 20px;
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-bottom: 30px;
            text-align: left;
          }
          .detail-item {
            display: flex;
            justify-content: space-between;
            font-size: 14px;
          }
          .detail-item span {
            color: var(--text-muted);
          }
          .detail-item strong {
            color: var(--text-main);
          }
          .success-actions {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }
          .btn-success-primary {
            background: var(--primary);
            color: #fff;
            border: none;
            padding: 12px;
            font-weight: 600;
            border-radius: var(--radius-md);
            cursor: pointer;
            width: 100%;
            transition: var(--transition);
          }
          .btn-success-primary:hover {
            background: var(--primary-hover);
          }
          .btn-success-secondary {
            background: transparent;
            color: var(--text-secondary);
            border: 1px solid var(--border);
            padding: 12px;
            font-weight: 600;
            border-radius: var(--radius-md);
            cursor: pointer;
            width: 100%;
            transition: var(--transition);
          }
          .btn-success-secondary:hover {
            background: var(--bg-subtle);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="booking-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Đặt Lịch Dịch Vụ Ô Tô</h1>
          <p>Điền thông tin đặt lịch để xe của bạn được đón tiếp chu đáo nhất</p>
        </div>
      </div>

      <div className="portal-container booking-container">
        <form onSubmit={handleSubmit} className="booking-form-card">
          {/* Section 1: Customer Info */}
          {!user && (
            <div className="form-section">
              <h3 className="section-title">1. Thông tin khách hàng</h3>
              <div className="form-grid">
                <div className="field">
                  <label>Họ và tên *</label>
                  <input type="text" name="fullName" value={form.fullName} onChange={handleInputChange} required placeholder="Nhập họ và tên của bạn" />
                </div>
                <div className="field">
                  <label>Số điện thoại *</label>
                  <input type="tel" name="phone" value={form.phone} onChange={handleInputChange} required placeholder="Nhập số điện thoại" />
                </div>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label>Địa chỉ email</label>
                  <input type="email" name="email" value={form.email} onChange={handleInputChange} placeholder="vi-du@domain.com" />
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Vehicle Selection */}
          <div className="form-section">
            <h3 className="section-title">{user ? "1. Thông tin phương tiện" : "2. Thông tin xe sửa chữa"}</h3>
            
            {user && myVehicles.length > 0 && (
              <div className="vehicle-selector-tabs">
                <button
                  type="button"
                  className={`tab-btn ${!isNewVehicle ? "active" : ""}`}
                  onClick={() => setIsNewVehicle(false)}
                >
                  Chọn từ danh sách xe của bạn
                </button>
                <button
                  type="button"
                  className={`tab-btn ${isNewVehicle ? "active" : ""}`}
                  onClick={() => setIsNewVehicle(true)}
                >
                  Đăng ký xe mới
                </button>
              </div>
            )}

            {!isNewVehicle && myVehicles.length > 0 ? (
              <div className="field">
                <label>Lựa chọn xe của bạn *</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="form-select-input"
                  required
                >
                  {myVehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.licensePlate} - {v.brandName} {v.model} ({v.year})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="form-grid">
                <div className="field">
                  <label>Biển số xe *</label>
                  <input type="text" name="licensePlate" value={form.licensePlate} onChange={handleInputChange} required placeholder="Ví dụ: 30F-12345" />
                </div>
                <div className="field">
                  <label>Hãng xe *</label>
                  <select name="brandId" value={form.brandId} onChange={handleInputChange} required className="form-select-input">
                    <option value="">-- Chọn hãng xe --</option>
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Mẫu xe (Model) *</label>
                  <input type="text" name="model" value={form.model} onChange={handleInputChange} required placeholder="Ví dụ: Camry, Civic..." />
                </div>
                <div className="field">
                  <label>Năm sản xuất</label>
                  <input type="number" name="year" value={form.year} onChange={handleInputChange} placeholder="Năm sản xuất" />
                </div>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label>Số khung (Chassis Number - Tùy chọn)</label>
                  <input type="text" name="chassisNumber" value={form.chassisNumber} onChange={handleInputChange} placeholder="Nhập số khung xe" />
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Booking Details */}
          <div className="form-section">
            <h3 className="section-title">{user ? "2. Chi tiết lịch hẹn" : "3. Chi tiết lịch hẹn"}</h3>
            <div className="form-grid">
              <div className="field">
                <label>Dịch vụ mong muốn *</label>
                <select name="serviceId" value={form.serviceId} onChange={handleInputChange} required className="form-select-input">
                  <option value="">-- Chọn dịch vụ sửa chữa --</option>
                  {displayServices.map(s => (
                    <option key={s.id} value={s.id}>{s.serviceName} ({Number(s.price).toLocaleString("vi-VN")}đ)</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Kỹ thuật viên mong muốn (Tùy chọn)</label>
                <select name="technicianId" value={form.technicianId} onChange={handleInputChange} className="form-select-input">
                  {technicians.map(t => (
                    <option key={t.id} value={t.id}>{t.fullName}</option>
                  ))}
                </select>
              </div>

              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Ngày & Giờ mong muốn *</label>
                <input
                  type="datetime-local"
                  name="bookingDate"
                  value={form.bookingDate}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Mô tả chi tiết triệu chứng lỗi / Ghi chú</label>
                <textarea
                  name="note"
                  value={form.note}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Ví dụ: Xe kêu cộc cộc khi phanh, cần bảo dưỡng định kỳ 20k km..."
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-submit-row">
            <button type="submit" className="btn-submit-booking" disabled={submitting}>
              {submitting ? "Đang xử lý đặt lịch..." : "Xác nhận Đặt Lịch Hẹn"}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .booking-portal-page {
          background: var(--bg-subtle);
          padding-bottom: 80px;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border-bottom: 2px solid var(--primary);
          padding: 60px 24px;
          text-align: center;
          color: #fff;
        }
        .banner-content h1 {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 12px;
        }
        .banner-content p {
          color: #cbd5e1;
          font-size: 15px;
        }
        .booking-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 24px 0 24px;
        }
        .booking-form-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          padding: 30px;
          box-shadow: var(--shadow-md);
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .form-section {
          border-bottom: 1px solid var(--border);
          padding-bottom: 24px;
        }
        .form-section:last-of-type {
          border-bottom: none;
          padding-bottom: 0;
        }
        .section-title {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 20px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }
        @media (max-width: 576px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .field label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .field input, .field select, .field textarea, .form-select-input {
          padding: 10px 14px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius-md);
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: var(--bg-card);
          color: var(--text-main);
          transition: var(--transition);
        }
        .field input:focus, .field select:focus, .field textarea:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px var(--primary-mid);
        }
        .vehicle-selector-tabs {
          display: flex;
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          overflow: hidden;
          margin-bottom: 20px;
        }
        .tab-btn {
          flex: 1;
          padding: 10px;
          border: none;
          background: var(--bg-subtle);
          color: var(--text-secondary);
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: var(--transition);
        }
        .tab-btn:hover {
          color: var(--primary);
        }
        .tab-btn.active {
          background: var(--primary-mid);
          color: var(--primary);
        }
        .form-submit-row {
          margin-top: 10px;
        }
        .btn-submit-booking {
          width: 100%;
          background: var(--primary);
          color: #fff;
          border: none;
          padding: 14px;
          font-size: 16px;
          font-weight: 700;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
        }
        .btn-submit-booking:hover {
          background: var(--primary-hover);
          box-shadow: var(--shadow-primary);
        }
        .booking-loader {
          text-align: center;
          padding: 100px 0;
        }
        .booking-loader .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border);
          border-top-color: var(--primary);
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

export default Booking;
