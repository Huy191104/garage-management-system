import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import appointmentService from "../../../shared/services/appointmentService";
import vehicleService from "../../../shared/services/vehicleService";
import { useToast } from "../../../shared/components/common/Toast";

function AppointmentTracking() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");

  // URL search parameters from Home page
  const urlPhone = searchParams.get("phone") || "";
  const urlKey = searchParams.get("key") || "";

  // Search/Lookup state
  const [searchPhone, setSearchPhone] = useState(urlPhone);
  const [searchKey, setSearchKey] = useState(urlKey);
  const [activePhone, setActivePhone] = useState(urlPhone);
  const [activeKey, setActiveKey] = useState(urlKey);

  // Edit form state
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [editForm, setEditForm] = useState({ appointmentDate: "", note: "" });
  const [updatingId, setUpdatingId] = useState(null);

  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const loadAppointments = async (phoneVal = activePhone, keyVal = activeKey) => {
    setLoading(true);
    try {
      // 1. Fetch all appointments from public endpoint
      const appRes = await appointmentService.getAll().catch(() => ({ data: { data: [] } }));
      const allAppointments = appRes?.data?.data || [];

      let filtered = [];

      if (user) {
        // Logged in: show ONLY their own appointments (via vehicles, phone, or name)
        const vehicleRes = await vehicleService.getAll().catch(() => ({ data: { data: [] } }));
        const allVehicles = vehicleRes?.data?.data || [];
        const myVehicles = allVehicles.filter(v => v.customerId === user.customerId);
        const myVehicleIds = myVehicles.map(v => v.id);

        filtered = allAppointments.filter(app => 
          myVehicleIds.includes(app.vehicleId) || 
          (user.phone && app.phone === user.phone) ||
          (user.fullName && app.customerName === user.fullName)
        );

        // Filter ONLY within their own appointments if they passed a search keyword (e.g. from Home page)
        if (keyVal.trim()) {
          const queryClean = keyVal.trim().toLowerCase();
          filtered = filtered.filter(app => 
            String(app.id) === queryClean ||
            (app.licensePlate && app.licensePlate.toLowerCase().includes(queryClean)) ||
            (app.phone && app.phone.toLowerCase().includes(queryClean))
          );
        }
      } else {
        // Guest user: MUST search by both phone number AND appointment key (id/license)
        if (phoneVal.trim() && keyVal.trim()) {
          const phoneClean = phoneVal.trim();
          const keyClean = keyVal.trim().toLowerCase();
          filtered = allAppointments.filter(app => 
            app.phone && app.phone.trim() === phoneClean &&
            (String(app.id) === keyClean || (app.licensePlate && app.licensePlate.toLowerCase().includes(keyClean)))
          );
        } else {
          filtered = [];
        }
      }

      // Sort by date newest
      filtered.sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));
      setAppointments(filtered);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể nạp danh sách lịch hẹn.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Sync search parameters from URL
  useEffect(() => {
    const phone = searchParams.get("phone") || "";
    const key = searchParams.get("key") || "";
    setSearchPhone(phone);
    setSearchKey(key);
    setActivePhone(phone);
    setActiveKey(key);
    loadAppointments(phone, key);
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActivePhone(searchPhone);
    setActiveKey(searchKey);
    loadAppointments(searchPhone, searchKey);
  };

  const handleCancelAppointment = async (app) => {
    if (!window.confirm("Bạn có chắc chắn muốn hủy lịch hẹn này không?")) return;

    setCancellingId(app.id);
    try {
      await appointmentService.update(app.id, {
        vehicleId: app.vehicleId,
        appointmentDate: app.appointmentDate,
        customerName: app.customerName,
        phone: app.phone,
        serviceRequest: app.serviceRequest,
        status: "CANCELLED",
        note: app.note ? `${app.note} (Khách hàng yêu cầu hủy lịch)` : "Khách hàng yêu cầu hủy lịch"
      });
      showToast("Thành công", "Đã hủy lịch hẹn sửa chữa.", "success");
      loadAppointments();
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể hủy lịch hẹn. Vui lòng thử lại sau.", "error");
    } finally {
      setCancellingId(null);
    }
  };

  const startEdit = (app) => {
    setEditingAppointment(app);
    // Convert to YYYY-MM-DDTHH:mm format for datetime-local picker input
    const localDate = app.appointmentDate ? app.appointmentDate.slice(0, 16) : "";
    setEditForm({
      appointmentDate: localDate,
      note: app.note || ""
    });
  };

  const cancelEdit = () => {
    setEditingAppointment(null);
  };

  const handleUpdateAppointment = async (e) => {
    e.preventDefault();
    if (!editForm.appointmentDate) {
      showToast("Lỗi", "Vui lòng chọn ngày giờ mới.", "error");
      return;
    }
    setUpdatingId(editingAppointment.id);
    try {
      await appointmentService.update(editingAppointment.id, {
        vehicleId: editingAppointment.vehicleId,
        appointmentDate: editForm.appointmentDate,
        customerName: editingAppointment.customerName,
        phone: editingAppointment.phone,
        serviceRequest: editingAppointment.serviceRequest,
        status: editingAppointment.status,
        note: editForm.note
      });
      showToast("Thành công", "Đã cập nhật lịch hẹn thành công.", "success");
      setEditingAppointment(null);
      loadAppointments();
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể cập nhật thông tin lịch hẹn. Vui lòng thử lại sau.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "PENDING": return "badge-pending";
      case "CONFIRMED": return "badge-confirmed";
      case "CHECKED_IN": return "badge-checked-in";
      case "COMPLETED": return "badge-completed";
      case "CANCELLED": return "badge-cancelled";
      default: return "badge-default";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "PENDING": return "Chờ xác nhận";
      case "CONFIRMED": return "Đã xác nhận";
      case "CHECKED_IN": return "Đã nhận xe";
      case "COMPLETED": return "Đã hoàn thành";
      case "CANCELLED": return "Đã hủy";
      default: return status || "Chờ xử lý";
    }
  };

  // Helper check conditions
  const canCancel = (app) => {
    // Condition: before date of repair and status is not checked in, completed, or cancelled
    const isUpcoming = new Date(app.appointmentDate) > new Date();
    const isNotStarted = app.status === "PENDING" || app.status === "CONFIRMED";
    return isUpcoming && isNotStarted;
  };

  const canEdit = (app) => {
    // Condition: status is PENDING (not confirmed yet)
    return app.status === "PENDING";
  };

  const filteredAppointments = statusFilter === "ALL"
    ? appointments
    : appointments.filter(a => a.status === statusFilter);

  return (
    <div className="appointment-tracking-page">
      <div className="portal-container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link className="breadcrumb-link" to="/home">Trang chủ</Link>
          <span className="breadcrumb-sep">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </span>
          <span className="breadcrumb-current">{user ? "Lịch hẹn của tôi" : "Tra cứu lịch hẹn"}</span>
        </div>

        {/* Header Title */}
        <div className="page-title-section">
          <div>
            <span className="page-eyebrow">{user ? "LỊCH HẸN" : "TIẾN ĐỘ ĐẶT LỊCH"}</span>
            <h1>{user ? "Lịch hẹn của tôi" : "Tra cứu lịch hẹn"}</h1>
            <p className="subtitle">
              {user 
                ? "Theo dõi tiến độ, trạng thái các cuộc hẹn đặt sửa chữa và bảo dưỡng xe của bạn"
                : "Theo dõi, chỉnh sửa hoặc hủy lịch hẹn đặt sửa chữa và bảo dưỡng xe của bạn"
              }
            </p>
          </div>
          <Link to="/booking" className="btn-book-new">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: 6 }}>
              <path d="M12 5v14M5 12h14" />
            </svg>
            Đặt lịch mới
          </Link>
        </div>

        {/* Search section card - Render ONLY for guest users */}
        {!user && (
          <div className="search-section-card">
            <form onSubmit={handleSearchSubmit} className="lookup-form">
              <div className="lookup-field-group" style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "15px", alignItems: "center" }}>
                <div className="lookup-input-wrapper">
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: 6 }}>
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  <input 
                    type="tel" 
                    placeholder="Số điện thoại đặt hẹn..." 
                    value={searchPhone}
                    onChange={(e) => setSearchPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="lookup-input-wrapper">
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: 6 }}>
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <input 
                    type="text" 
                    placeholder="Mã lịch hẹn hoặc Biển số xe..." 
                    value={searchKey}
                    onChange={(e) => setSearchKey(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-lookup-submit">Tra cứu lịch hẹn</button>
              </div>
              {!activeKey && (
                <p className="lookup-hint">Vui lòng nhập cả Số điện thoại và Mã lịch hẹn/Biển số xe để tra cứu lịch hẹn.</p>
              )}
            </form>
          </div>
        )}

        {/* Filters bar */}
        {(appointments.length > 0 || activeKey) && (
          <div className="filter-bar">
            <button 
              className={`filter-tab ${statusFilter === "ALL" ? "active" : ""}`}
              onClick={() => setStatusFilter("ALL")}
            >
              Tất cả ({appointments.length})
            </button>
            <button 
              className={`filter-tab ${statusFilter === "PENDING" ? "active" : ""}`}
              onClick={() => setStatusFilter("PENDING")}
            >
              Chờ xác nhận ({appointments.filter(a => a.status === "PENDING").length})
            </button>
            <button 
              className={`filter-tab ${statusFilter === "CONFIRMED" ? "active" : ""}`}
              onClick={() => setStatusFilter("CONFIRMED")}
            >
              Đã xác nhận ({appointments.filter(a => a.status === "CONFIRMED").length})
            </button>
            <button 
              className={`filter-tab ${statusFilter === "CHECKED_IN" ? "active" : ""}`}
              onClick={() => setStatusFilter("CHECKED_IN")}
            >
              Đã nhận xe ({appointments.filter(a => a.status === "CHECKED_IN").length})
            </button>
            <button 
              className={`filter-tab ${statusFilter === "COMPLETED" ? "active" : ""}`}
              onClick={() => setStatusFilter("COMPLETED")}
            >
              Đã hoàn thành ({appointments.filter(a => a.status === "COMPLETED").length})
            </button>
            <button 
              className={`filter-tab ${statusFilter === "CANCELLED" ? "active" : ""}`}
              onClick={() => setStatusFilter("CANCELLED")}
            >
              Đã hủy ({appointments.filter(a => a.status === "CANCELLED").length})
            </button>
          </div>
        )}

        {/* List of bookings */}
        {loading ? (
          <div className="loader-box">
            <div className="spinner"></div>
            <p>Đang tải thông tin lịch hẹn...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="empty-state-box">
            <div className="empty-icon-wrap">
              <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <h3>{activeKey ? "Không tìm thấy lịch hẹn nào" : "Hãy nhập thông tin để tra cứu"}</h3>
            <p>
              {activeKey 
                ? "Không tìm thấy lịch hẹn nào tương ứng với thông tin của bạn. Vui lòng kiểm tra lại Số điện thoại và Mã lịch/Biển số xe."
                : "Nhập Số điện thoại và Mã lịch hẹn hoặc Biển số xe để bắt đầu tra cứu thông tin đặt lịch hẹn."}
            </p>
            {!activeKey && (
              <Link to="/booking" className="btn-book-new" style={{ display: "inline-flex", marginTop: 20 }}>
                Đặt lịch hẹn mới
              </Link>
            )}
          </div>
        ) : (
          <div className="appointments-grid">
            {filteredAppointments.map(app => (
              <div key={app.id} className="appointment-card">
                <div className="card-header">
                  <div className="date-time-group">
                    <span className="card-date-label">Lịch hẹn #{app.id}</span>
                    <span className="card-date-val">
                      {new Date(app.appointmentDate).toLocaleString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric"
                      })}
                    </span>
                  </div>
                  <span className={`status-badge ${getStatusBadgeClass(app.status)}`}>
                    {getStatusLabel(app.status)}
                  </span>
                </div>

                <div className="card-body" style={{ display: "flex", gap: "16px", justifyContent: "space-between", alignItems: "stretch" }}>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="info-row">
                      <span className="label">Khách hàng:</span>
                      <span className="val">{app.customerName || "Khách vãng lai"}</span>
                    </div>

                    <div className="info-row">
                      <span className="label">Số điện thoại:</span>
                      <span className="val">{app.phone || "N/A"}</span>
                    </div>

                    <div className="info-row">
                      <span className="label">Biển số xe:</span>
                      <span className="val license-plate-badge">{app.licensePlate || "N/A"}</span>
                    </div>

                    <div className="info-row">
                      <span className="label">Dịch vụ yêu cầu:</span>
                      <span className="val highlight-services">{app.serviceRequest || "Kiểm tra tổng quát"}</span>
                    </div>

                    {app.note && (
                      <div className="note-box" style={{ marginTop: "4px" }}>
                        <span className="note-title">Ghi chú triệu chứng:</span>
                        <p>{app.note}</p>
                      </div>
                    )}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", paddingLeft: "16px", borderLeft: "1px solid rgba(255, 255, 255, 0.08)", flexShrink: 0 }}>
                    <div style={{ background: "#ffffff", padding: "8px", borderRadius: "8px", width: "90px", height: "90px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}>
                      <QRCodeSVG
                        value={`GMS-APP-${app.id}`}
                        size={74}
                        bgColor={"#ffffff"}
                        fgColor={"#0f172a"}
                        level={"M"}
                      />
                    </div>
                    <span style={{ fontSize: "10.5px", color: "#94a3b8", marginTop: "6px", fontWeight: 600 }}>QR Tiếp nhận</span>
                  </div>
                </div>

                {(canCancel(app) || canEdit(app)) && (
                  <div className="card-footer">
                    {canEdit(app) && (
                      <button 
                        className="btn-edit"
                        onClick={() => startEdit(app)}
                      >
                        Sửa thông tin
                      </button>
                    )}
                    {canCancel(app) && (
                      <button 
                        className="btn-cancel" 
                        onClick={() => handleCancelAppointment(app)}
                        disabled={cancellingId === app.id}
                      >
                        {cancellingId === app.id ? "Đang xử lý..." : "Hủy lịch hẹn"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Appointment Modal Popup */}
      {editingAppointment && (
        <div className="custom-modal-overlay">
          <div className="custom-modal-card">
            <div className="modal-header">
              <h3>Chỉnh sửa Lịch Hẹn #{editingAppointment.id}</h3>
              <button className="btn-close-modal" onClick={cancelEdit}>
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            
            <form onSubmit={handleUpdateAppointment}>
              <div className="modal-field">
                <label>Thời gian hẹn mới *</label>
                <input
                  type="datetime-local"
                  value={editForm.appointmentDate}
                  onChange={(e) => setEditForm({ ...editForm, appointmentDate: e.target.value })}
                  required
                />
              </div>
              
              <div className="modal-field">
                <label>Mô tả lỗi / Ghi chú mới</label>
                <textarea
                  rows={4}
                  value={editForm.note}
                  onChange={(e) => setEditForm({ ...editForm, note: e.target.value })}
                  placeholder="Ví dụ: Đổi lịch sang buổi chiều, xe có tiếng kêu lạ khi phanh..."
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={cancelEdit}>Quay lại</button>
                <button type="submit" className="btn-modal-save" disabled={updatingId === editingAppointment.id}>
                  {updatingId === editingAppointment.id ? "Đang lưu..." : "Xác nhận cập nhật"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .appointment-tracking-page {
          background-color: #0b0d10; /* Dark background matching homepage */
          padding-bottom: 80px;
          min-height: 750px;
          font-family: 'Inter', sans-serif;
          color: #ffffff;
        }
        .portal-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 30px 24px 0 24px;
        }
        
        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 24px;
        }
        .breadcrumb-link {
          color: #8c96a3;
          font-size: 13px;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .breadcrumb-link:hover {
          color: var(--primary);
        }
        .breadcrumb-sep {
          color: #4b5563;
          display: flex;
          align-items: center;
        }
        .breadcrumb-current {
          color: #cbd5e1;
          font-size: 13px;
          font-weight: 500;
        }

        .page-title-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 35px;
        }
        @media (max-width: 768px) {
          .page-title-section {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
          }
        }
        .page-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 8px;
        }
        .page-title-section h1 {
          font-size: 32px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin: 0;
        }
        .page-title-section .subtitle {
          font-size: 14.5px;
          color: #8c96a3;
          margin-top: 6px;
        }
        .btn-book-new {
          display: inline-flex;
          align-items: center;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          font-weight: 700;
          font-size: 13.5px;
          padding: 10px 20px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.2);
        }
        .btn-book-new:hover {
          box-shadow: 0 6px 20px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
          color: #ffffff;
        }

        /* Search Section styling */
        .search-section-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 30px;
          margin-bottom: 40px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        .lookup-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .lookup-field-group {
          display: flex;
          gap: 15px;
        }
        @media (max-width: 768px) {
          .lookup-field-group {
            flex-direction: column;
          }
        }
        .lookup-input-wrapper {
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.03);
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          padding: 0 14px;
          flex: 1;
          color: #8c96a3;
          transition: all 0.25s ease;
        }
        .lookup-input-wrapper:focus-within {
          border-color: var(--primary);
          background: rgba(255, 255, 255, 0.06);
          box-shadow: 0 0 10px rgba(255, 106, 26, 0.15);
          color: #ffffff;
        }
        .lookup-input-wrapper svg {
          flex-shrink: 0;
        }
        .lookup-input-wrapper input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: #ffffff;
          padding: 12px 10px;
          font-family: inherit;
          font-size: 14.5px;
        }
        .lookup-input-wrapper input::placeholder {
          color: #64748b;
        }
        .btn-lookup-submit {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #ffffff;
          border: none;
          padding: 12px 28px;
          border-radius: var(--radius-md);
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .btn-lookup-submit:hover {
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
        }
        .lookup-hint {
          font-size: 13px;
          color: #64748b;
          text-align: left;
          margin: 0;
          padding-left: 4px;
        }

        /* Filter Tab Styles */
        .filter-bar {
          display: flex;
          gap: 8px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 10px;
          margin-bottom: 30px;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .filter-bar::-webkit-scrollbar {
          display: none;
        }
        .filter-tab {
          background: transparent;
          border: none;
          padding: 8px 16px;
          font-size: 13.5px;
          font-weight: 600;
          color: #8c96a3;
          cursor: pointer;
          border-radius: var(--radius-md);
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .filter-tab:hover {
          color: #ff8c3a;
          background: rgba(255, 106, 26, 0.05);
        }
        .filter-tab.active {
          color: #ffffff;
          background: rgba(255, 106, 26, 0.15);
          border: 1px solid rgba(255, 106, 26, 0.25);
        }

        /* Card list layout */
        .appointments-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 24px;
        }
        @media (max-width: 576px) {
          .appointments-grid {
            grid-template-columns: 1fr;
          }
        }
        .appointment-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
        }
        .appointment-card:hover {
          transform: translateY(-3px);
          border-color: rgba(255, 106, 26, 0.25);
          box-shadow: 0 15px 30px rgba(0,0,0,0.4), 0 0 15px rgba(255, 85, 0, 0.05);
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 20px 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(255, 255, 255, 0.01);
        }
        .date-time-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .card-date-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #ff8c3a;
          font-weight: 700;
        }
        .card-date-val {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
        }
        
        /* Badges styling */
        .status-badge {
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          text-transform: uppercase;
        }
        .badge-pending {
          background: rgba(217, 119, 6, 0.1);
          color: #f59e0b;
          border: 1px solid rgba(217, 119, 6, 0.2);
        }
        .badge-confirmed {
          background: rgba(2, 132, 199, 0.1);
          color: #38bdf8;
          border: 1px solid rgba(2, 132, 199, 0.2);
        }
        .badge-checked-in {
          background: rgba(3, 105, 161, 0.15);
          color: #0ea5e9;
          border: 1px solid rgba(3, 105, 161, 0.2);
        }
        .badge-completed {
          background: rgba(22, 163, 74, 0.1);
          color: #4ade80;
          border: 1px solid rgba(22, 163, 74, 0.2);
        }
        .badge-cancelled {
          background: rgba(220, 38, 38, 0.1);
          color: #f87171;
          border: 1px solid rgba(220, 38, 38, 0.2);
        }
        .badge-default {
          background: rgba(71, 85, 105, 0.1);
          color: #94a3b8;
          border: 1px solid rgba(71, 85, 105, 0.2);
        }

        .card-body {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          flex: 1;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          font-size: 13.5px;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.06);
          padding-bottom: 8px;
        }
        .info-row .label {
          color: #94a3b8;
        }
        .info-row .val {
          font-weight: 600;
          color: #ffffff;
        }
        .license-plate-badge {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 2px 8px;
          border-radius: 4px;
          font-family: monospace;
          font-size: 12.5px;
          color: #cbd5e1;
        }
        .highlight-services {
          color: #ff8c3a !important;
          font-weight: 700 !important;
        }
        
        .note-box {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-md);
          padding: 12px 14px;
          margin-top: 4px;
        }
        .note-title {
          font-size: 11px;
          font-weight: 700;
          color: #8c96a3;
          text-transform: uppercase;
          display: block;
          margin-bottom: 6px;
          letter-spacing: 0.5px;
        }
        .note-box p {
          font-size: 13px;
          color: #cbd5e1;
          line-height: 1.5;
          margin: 0;
        }

        .card-footer {
          padding: 16px 24px;
          background: rgba(255, 255, 255, 0.01);
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
        .btn-cancel {
          background: transparent;
          border: 1.5px solid rgba(239, 68, 68, 0.4);
          color: #ef4444;
          font-size: 12.5px;
          font-weight: 600;
          padding: 7px 16px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-cancel:hover {
          background: #ef4444;
          color: #ffffff;
          border-color: #ef4444;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.2);
        }
        
        .btn-edit {
          background: transparent;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          color: #cbd5e1;
          font-size: 12.5px;
          font-weight: 600;
          padding: 7px 16px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-edit:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.3);
        }

        /* Loader & Empty states */
        .loader-box {
          text-align: center;
          padding: 80px 0;
          color: #8c96a3;
        }
        .loader-box .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.08);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        .empty-state-box {
          text-align: center;
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 60px 24px;
          max-width: 500px;
          margin: 40px auto 0 auto;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        .empty-icon-wrap {
          color: #4b5563;
          margin-bottom: 16px;
        }
        .empty-state-box h3 {
          font-size: 17px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 8px;
        }
        .empty-state-box p {
          font-size: 13.5px;
          color: #8c96a3;
          line-height: 1.5;
          margin: 0;
        }
        
        /* Modal Popup styles */
        .custom-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          z-index: 1100;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        .custom-modal-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          width: 100%;
          max-width: 500px;
          padding: 30px;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
          animation: modalFadeIn 0.3s ease;
        }
        @keyframes modalFadeIn {
          from { transform: translateY(15px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }
        .modal-header h3 {
          font-size: 19px;
          font-weight: 800;
          color: #ffffff;
          margin: 0;
        }
        .btn-close-modal {
          background: transparent;
          border: none;
          color: #8c96a3;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          border-radius: 50%;
          transition: all 0.2s ease;
        }
        .btn-close-modal:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
        }
        .modal-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 20px;
        }
        .modal-field label {
          font-size: 13px;
          font-weight: 600;
          color: #cbd5e1;
        }
        .modal-field input, .modal-field textarea {
          background: rgba(255, 255, 255, 0.03);
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          padding: 10px 14px;
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
        }
        .modal-field input:focus, .modal-field textarea:focus {
          border-color: var(--primary);
          background: rgba(255, 255, 255, 0.06);
          box-shadow: 0 0 10px rgba(255, 106, 26, 0.2);
        }
        /* Style date-time picker in modal to be white */
        .modal-field input[type="datetime-local"] {
          color-scheme: dark;
        }
        .modal-field input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          background-color: #ffffff;
          padding: 4px;
          border-radius: var(--radius-sm);
          filter: invert(0) !important;
          opacity: 1 !important;
          cursor: pointer;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 24px;
        }
        .btn-modal-cancel {
          background: transparent;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          color: #cbd5e1;
          padding: 10px 20px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 13.5px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-modal-cancel:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
        }
        .btn-modal-save {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #ffffff;
          border: none;
          padding: 10px 24px;
          border-radius: var(--radius-md);
          font-weight: 700;
          font-size: 13.5px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-modal-save:hover {
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default AppointmentTracking;
