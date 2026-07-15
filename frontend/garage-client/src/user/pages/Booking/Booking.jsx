import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import vehicleService from "../../../shared/services/vehicleService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import repairServiceService from "../../../shared/services/repairServiceService";
import userService from "../../../shared/services/userService";
import customerService from "../../../shared/services/customerService";
import appointmentService from "../../../shared/services/appointmentService";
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
  const [selectedServiceIds, setSelectedServiceIds] = useState(
    initialServiceId ? [String(initialServiceId)] : []
  );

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
    technicianId: "",
    bookingDate: initialBookingDate,
    note: initialNote
  });

  const toggleServiceSelection = (id) => {
    const idStr = String(id);
    setSelectedServiceIds(prev => {
      if (prev.includes(idStr)) {
        return prev.filter(item => item !== idStr);
      } else {
        return [...prev, idStr];
      }
    });
  };

  const loadOptions = async () => {
    setLoadingOptions(true);
    try {
      const [brandRes, serviceRes, userRes] = await Promise.all([
        vehicleBrandService.getAll().catch(() => ({ data: { data: [] } })),
        repairServiceService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        user
          ? userService.getAll().catch(() => ({ data: { data: [] } }))
          : Promise.resolve({ data: { data: [] } })
      ]);

      const brandList = brandRes?.data?.data || [];
      const serviceList = serviceRes?.data?.data || [];
      const techList = (userRes?.data?.data || []).filter(u => u.role === "TECHNICIAN");

      setBrands(brandList);
      setServices(serviceList);
      setTechnicians(techList);

      // If logged in, load matching vehicles and customer profile
      if (user) {
        const [vehicleRes, userProfileRes] = await Promise.all([
          vehicleService.getAll().catch(() => ({ data: { data: [] } })),
          userService.getById(user.id).catch(() => null)
        ]);

        if (userProfileRes) {
          const userData = userProfileRes.data.data;
          setForm(prev => ({
            ...prev,
            fullName: userData.fullName || prev.fullName,
            phone: userData.phone || prev.phone,
            email: userData.email || prev.email
          }));
        }

        const allVehicles = vehicleRes?.data?.data || [];
        // Find vehicles belonging to the customer
        const filteredVehicles = allVehicles.filter(v =>
          v.customerId === user.customerId
        );

        setMyVehicles(filteredVehicles);
        if (filteredVehicles.length > 0) {
          const firstVeh = filteredVehicles[0];
          setSelectedVehicleId(firstVeh.id);
          setIsNewVehicle(false);
          setForm(prev => ({
            ...prev,
            fullName: userProfileRes?.data?.data?.fullName || prev.fullName,
            phone: userProfileRes?.data?.data?.phone || prev.phone,
            email: userProfileRes?.data?.data?.email || prev.email,
            licensePlate: firstVeh.licensePlate || "",
            brandId: firstVeh.brandId || "",
            model: firstVeh.model || "",
            year: firstVeh.year || new Date().getFullYear(),
            chassisNumber: firstVeh.chassisNumber || ""
          }));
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
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      // If user starts editing any of the vehicle inputs, mark as new vehicle
      if (["licensePlate", "brandId", "model", "year"].includes(name)) {
        setIsNewVehicle(true);
        setSelectedVehicleId("");
      }
      return updated;
    });
  };

  const handleQuickVehicleSelect = (e) => {
    const vId = e.target.value;
    if (!vId) {
      setForm(prev => ({
        ...prev,
        licensePlate: "",
        brandId: "",
        model: "",
        year: new Date().getFullYear(),
        chassisNumber: ""
      }));
      setSelectedVehicleId("");
      setIsNewVehicle(true);
    } else {
      const selected = myVehicles.find(v => String(v.id) === String(vId));
      if (selected) {
        setForm(prev => ({
          ...prev,
          licensePlate: selected.licensePlate || "",
          brandId: selected.brandId || "",
          model: selected.model || "",
          year: selected.year || new Date().getFullYear(),
          chassisNumber: selected.chassisNumber || ""
        }));
        setSelectedVehicleId(vId);
        setIsNewVehicle(false);
      }
    }
  };

  const getMinDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.bookingDate) {
      showToast("Lỗi", "Vui lòng chọn ngày giờ đặt lịch hẹn.", "error");
      return;
    }
    if (new Date(form.bookingDate) < new Date()) {
      showToast("Lỗi", "Ngày giờ đặt lịch hẹn không được ở trong quá khứ.", "error");
      return;
    }
    if (selectedServiceIds.length === 0) {
      showToast("Lỗi", "Vui lòng chọn ít nhất một dịch vụ sửa chữa.", "error");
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
          let existingCusts = [];
          if (user) {
            // Find customer by phone only if authenticated to prevent 401 security redirect
            const custRes = await customerService.getAll({ keyword: form.phone }).catch(() => ({ data: { data: [] } }));
            existingCusts = custRes?.data?.data || [];
          }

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

      const selectedServicesNames = selectedServiceIds.map(id => {
        const s = services.find(srv => String(srv.id) === String(id));
        return s ? s.serviceName : "";
      }).filter(Boolean).join(", ");

      const appointmentRes = await appointmentService.create({
        vehicleId: vehicleId,
        appointmentDate: form.bookingDate,
        customerName: form.fullName,
        phone: form.phone,
        serviceRequest: selectedServicesNames,
        status: "PENDING",
        note: form.note
      });

      const createdAppointment = appointmentRes.data.data;
      setBookingSuccess(createdAppointment);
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
      <div className="booking-portal-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 0" }}>
        <div className="portal-container booking-success-page" style={{ margin: "0 auto" }}>
          <div className="success-card">
            <div className="success-icon">
              <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2.5" fill="none">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h2>Đặt Lịch Hẹn Thành Công!</h2>
            <p className="success-desc">Cảm ơn bạn đã lựa chọn GMS Garage. Hãy đến đúng giờ theo lịch hẹn để chúng tôi chuẩn bị đầy đủ trang thiết bị và phục vụ bạn một cách nhanh chóng, chu đáo nhất nhé!</p>

            <div className="booking-details-box">
              <div className="detail-item">
                <span>Mã phiếu hẹn:</span>
                <strong>#{bookingSuccess.id}</strong>
              </div>
              <div className="detail-item">
                <span>Thời gian hẹn:</span>
                <strong>{new Date(bookingSuccess.appointmentDate).toLocaleString("vi-VN")}</strong>
              </div>
              <div className="detail-item">
                <span>Trạng thái:</span>
                <span className="badge-pending">ĐANG CHỜ DUYỆT</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "30px" }}>
              <div style={{ background: "#ffffff", padding: "12px", borderRadius: "10px", width: "140px", height: "140px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)" }}>
                <QRCodeSVG
                  value={`GMS-APP-${bookingSuccess.id}`}
                  size={120}
                  bgColor={"#ffffff"}
                  fgColor={"#0f172a"}
                  level={"H"}
                  includeMargin={false}
                />
              </div>
              <span style={{ fontSize: "12px", color: "#94a3b8", marginTop: "10px", fontWeight: 500 }}>Đưa mã QR này cho nhân viên tiếp nhận khi đến garage</span>
            </div>

            <div className="success-actions">
              <button onClick={() => navigate(`/appointment-tracking?phone=${encodeURIComponent(bookingSuccess.phone)}&key=${encodeURIComponent(bookingSuccess.id)}`)} className="btn-success-primary">
                Theo dõi lịch hẹn
              </button>
              <button onClick={() => setBookingSuccess(null)} className="btn-success-secondary">
                Đặt lịch hẹn mới
              </button>
            </div>
          </div>

          <style>{`
            .booking-portal-page {
              background: #0b0d10 !important;
              color: #ffffff;
              min-height: 100vh;
              font-family: 'Inter', sans-serif;
            }
            .booking-success-page {
              max-width: 600px;
              padding: 0 24px;
              font-family: 'Inter', sans-serif;
            }
            .success-card {
              background: #131722;
              border: 1px solid rgba(255, 255, 255, 0.06);
              border-radius: var(--radius-xl);
              padding: 50px 40px;
              text-align: center;
              box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
            }
            .success-icon {
              width: 80px;
              height: 80px;
              background: rgba(34, 197, 94, 0.1);
              color: #22c55e;
              border: 1.5px solid rgba(34, 197, 94, 0.25);
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              margin: 0 auto 24px auto;
            }
            .success-card h2 {
              font-size: 26px;
              font-weight: 800;
              color: #ffffff;
              margin-bottom: 14px;
              letter-spacing: -0.5px;
            }
            .success-desc {
              color: #94a3b8;
              font-size: 14px;
              line-height: 1.6;
              margin-bottom: 30px;
            }
            .booking-details-box {
              background: rgba(255, 255, 255, 0.02);
              border: 1px solid rgba(255, 255, 255, 0.05);
              border-radius: var(--radius-lg);
              padding: 20px 24px;
              display: flex;
              flex-direction: column;
              gap: 14px;
              margin-bottom: 35px;
              text-align: left;
            }
            .booking-details-box .detail-item {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 16px;
              border: none !important;
              padding: 0 !important;
              background: transparent !important;
              transition: none !important;
            }
            .booking-details-box .detail-item:hover {
              background: transparent !important;
              background-color: transparent !important;
            }
            .detail-item span {
              color: #94a3b8;
            }
            .detail-item strong {
              color: #ffffff;
              font-weight: 600;
            }
            .badge-pending {
              background: rgba(217, 119, 6, 0.1);
              color: #f59e0b;
              border: 1px solid rgba(217, 119, 6, 0.2);
              font-size: 12px;
              font-weight: 700;
              padding: 4px 10px;
              border-radius: 9999px;
              text-transform: uppercase;
            }
            .success-actions {
              display: flex;
              flex-direction: column;
              gap: 12px;
            }
            .btn-success-primary {
              background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
              color: #ffffff;
              border: none;
              padding: 14px;
              font-weight: 700;
              font-size: 14px;
              border-radius: var(--radius-md);
              cursor: pointer;
              width: 100%;
              transition: all 0.2s ease;
              box-shadow: 0 4px 15px rgba(255, 85, 0, 0.2);
            }
            .btn-success-primary:hover {
              box-shadow: 0 6px 20px rgba(255, 85, 0, 0.35);
              transform: translateY(-1px);
            }
            .btn-success-secondary {
              background: transparent;
              color: #cbd5e1;
              border: 1.5px solid rgba(255, 255, 255, 0.15);
              padding: 14px;
              font-weight: 600;
              font-size: 14px;
              border-radius: var(--radius-md);
              cursor: pointer;
              width: 100%;
              transition: all 0.2s ease;
            }
            .btn-success-secondary:hover {
              border-color: var(--primary);
              color: #ffffff;
            }
          `}</style>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <span className="page-eyebrow" style={{ display: "block", color: "var(--primary)", fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "12px" }}>ĐẶT LỊCH DỊCH VỤ</span>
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
              <div className="field" style={{ marginBottom: "20px" }}>
                <label>Chọn xe từ danh sách đã đăng ký (Tự động điền)</label>
                <select
                  onChange={handleQuickVehicleSelect}
                  className="form-select-input"
                  value={selectedVehicleId}
                >
                  <option value="">-- Tự nhập xe khác / Đăng ký mới --</option>
                  {myVehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.licensePlate} - {v.brandName} {v.model} ({v.year})
                    </option>
                  ))}
                </select>
              </div>
            )}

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
            </div>
          </div>

          {/* Section 3: Booking Details */}
          <div className="form-section">
            <h3 className="section-title">{user ? "2. Chi tiết lịch hẹn" : "3. Chi tiết lịch hẹn"}</h3>
            <div className="form-grid">
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Dịch vụ mong muốn (Chọn một hoặc nhiều) *</label>
                <div className="services-checkbox-grid">
                  {displayServices.map(s => {
                    const isSelected = selectedServiceIds.includes(String(s.id));
                    return (
                      <div
                        key={s.id}
                        className={`service-checkbox-card ${isSelected ? "selected" : ""}`}
                        onClick={() => toggleServiceSelection(s.id)}
                      >
                        <div className="checkbox-indicator">
                          {isSelected && (
                            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="3" fill="none">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                        <div className="service-card-info">
                          <span className="service-card-name">{s.serviceName}</span>
                          <span className="service-card-price">{Number(s.price).toLocaleString("vi-VN")}đ</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Kỹ thuật viên mong muốn (Tùy chọn)</label>
                <select name="technicianId" value={form.technicianId} onChange={handleInputChange} className="form-select-input">
                  <option value="">Tùy chọn (Kỹ thuật viên bất kỳ)</option>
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
                  min={getMinDateTime()}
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
          background: #0b0d10; /* Dark background matching homepage */
          padding-bottom: 80px;
          min-height: 600px;
          font-family: 'Inter', sans-serif;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #10141e 0%, #07090e 100%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding: 60px 24px;
          text-align: center;
          color: #fff;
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
          font-size: 32px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin: 0 0 12px 0;
        }
        .banner-content p {
          color: #8c96a3;
          font-size: 15px;
          margin: 0;
        }
        .booking-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 24px 0 24px;
        }
        .booking-form-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 40px;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .form-section {
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 30px;
        }
        .form-section:last-of-type {
          border-bottom: none;
          padding-bottom: 0;
        }
        .section-title {
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 24px;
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
          color: #cbd5e1;
        }
        .field input, .field select, .field textarea, .form-select-input {
          padding: 10px 14px;
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: rgba(255, 255, 255, 0.03);
          color: #ffffff;
          transition: all 0.25s ease;
        }
        .field input:focus, .field select:focus, .field textarea:focus, .form-select-input:focus {
          border-color: var(--primary);
          background: rgba(255, 255, 255, 0.06);
          box-shadow: 0 0 10px rgba(255, 106, 26, 0.2);
        }
        .field select option, .form-select-input option {
          background-color: #131722; /* Dark background matching card */
          color: #ffffff;            /* White text */
        }
        .field input[type="datetime-local"] {
          color-scheme: dark;
          color: #ffffff;
        }
        .field input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          background-color: rgba(255, 255, 255, 0.15); /* Light gray background to separate from input bg */
          padding: 6px;
          border-radius: var(--radius-sm);
          filter: invert(1) !important; /* Invert black icon to white */
          opacity: 1 !important;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .field input[type="datetime-local"]::-webkit-calendar-picker-indicator:hover {
          background-color: var(--primary); /* Glow orange on hover */
          filter: invert(0) !important; /* Make icon dark on orange background */
        }
        .vehicle-selector-tabs {
          display: flex;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          overflow: hidden;
          margin-bottom: 20px;
        }
        .tab-btn {
          flex: 1;
          padding: 10px;
          border: none;
          background: rgba(255, 255, 255, 0.03);
          color: #cbd5e1;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          transition: all 0.2s ease;
        }
        .tab-btn:hover {
          color: var(--primary);
        }
        .tab-btn.active {
          background: rgba(255, 106, 26, 0.1);
          color: var(--primary);
        }
        .form-submit-row {
          margin-top: 10px;
        }
        .btn-submit-booking {
          width: 100%;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          padding: 14px;
          font-size: 16px;
          font-weight: 700;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-submit-booking:hover {
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
        }
        .booking-loader {
          text-align: center;
          padding: 100px 0;
          background: #0b0d10;
          min-height: 100vh;
          color: #8c96a3;
        }
        .booking-loader .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.08);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
 
        .services-checkbox-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 12px;
          margin-top: 6px;
        }
        .service-checkbox-card {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1.5px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
          user-select: none;
        }
        .service-checkbox-card:hover {
          background: rgba(255, 106, 26, 0.05);
          border-color: rgba(255, 106, 26, 0.25);
        }
        .service-checkbox-card.selected {
          background: rgba(255, 106, 26, 0.1);
          border-color: var(--primary);
          box-shadow: 0 0 0 1px var(--primary);
        }
        .checkbox-indicator {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          color: #fff;
          background: transparent;
          flex-shrink: 0;
        }
        .service-checkbox-card.selected .checkbox-indicator {
          background: var(--primary);
          border-color: var(--primary);
        }
        .service-card-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
          text-align: left;
        }
        .service-card-name {
          font-size: 13.5px;
          font-weight: 700;
          color: #ffffff;
        }
        .service-card-price {
          font-size: 12px;
          color: #ff8c3a;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}

export default Booking;
