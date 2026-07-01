import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import appointmentService from "../../../shared/services/appointmentService";
import vehicleService from "../../../shared/services/vehicleService";
import { useToast } from "../../../shared/components/common/Toast";

function AppointmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState(null);
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const loadDetail = async () => {
    setLoading(true);
    try {
      const res = await appointmentService.getById(id);
      const data = res.data.data;
      setAppointment(data);

      if (data.vehicleId) {
        const vehRes = await vehicleService.getById(data.vehicleId).catch(() => null);
        if (vehRes) {
          setVehicle(vehRes.data.data);
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải chi tiết lịch hẹn.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDetail();
    }, 0);
    return () => clearTimeout(timer);
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "COMPLETED":
        return <span className="badge success" style={{ padding: "6px 14px", fontSize: "13px" }}>Hoàn thành</span>;
      case "CONFIRMED":
        return <span className="badge info" style={{ padding: "6px 14px", fontSize: "13px" }}>Đã xác nhận</span>;
      case "CANCELLED":
        return <span className="badge danger" style={{ padding: "6px 14px", fontSize: "13px" }}>Đã hủy</span>;
      case "PENDING":
      default:
        return <span className="badge warning" style={{ padding: "6px 14px", fontSize: "13px" }}>Chờ duyệt</span>;
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin lịch hẹn...</p>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="page-card" style={{ textAlign: "center", padding: "40px" }}>
        <h3 style={{ color: "var(--danger)" }}>Không tìm thấy lịch hẹn</h3>
        <button className="btn-secondary" style={{ marginTop: "16px" }} onClick={() => navigate("/admin/appointments")}>Quay lại danh sách</button>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/appointments">Danh sách lịch hẹn</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chi tiết lịch hẹn #{id}</span>
      </div>

      <div className="page-card">
        <div className="page-header" style={{ borderBottom: "1px solid var(--border)", paddingBottom: "20px", marginBottom: "24px" }}>
          <div className="page-header-info">
            <div className="page-header-icon" style={{ background: "var(--primary-light)", color: "var(--primary)" }}>
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <h2 style={{ fontSize: "20px", fontWeight: 850 }}>Chi tiết lịch hẹn #{id}</h2>
              <p>Mã đặt lịch: GMS-APP-{id.toString().padStart(5, "0")}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button className="btn-secondary" onClick={() => navigate("/admin/appointments")}>
              Quay lại
            </button>
            <Link className="btn-primary" to={`/admin/appointments/edit/${id}`}>
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: "6px" }}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Chỉnh sửa
            </Link>
          </div>
        </div>

        <div className="form-grid-2" style={{ gap: "30px", marginBottom: "30px" }}>
          {/* Left Column: Customer & Appointment Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div>
              <h3 style={{ fontSize: "15px", fontWeight: 750, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.5px", marginBottom: "14px" }}>
                Thông tin khách hàng
              </h3>
              <div style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Khách hàng:</span>
                  <strong style={{ color: "var(--text-main)" }}>{appointment.customerName}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Số điện thoại:</span>
                  <a href={`tel:${appointment.phone}`} style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "none" }}>{appointment.phone}</a>
                </div>
                {vehicle && vehicle.customerId && (
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", borderTop: "1px solid var(--border)", paddingTop: "12px", marginTop: "4px" }}>
                    <span style={{ color: "var(--text-muted)" }}>Hồ sơ khách hàng:</span>
                    <Link to={`/admin/customers/${vehicle.customerId}`} style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "underline" }}>Xem chi tiết khách hàng</Link>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: "15px", fontWeight: 750, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.5px", marginBottom: "14px" }}>
                Trạng thái & Lịch hẹn
              </h3>
              <div style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Trạng thái:</span>
                  {getStatusBadge(appointment.status)}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Thời gian đặt:</span>
                  <strong style={{ color: "var(--text-main)", textAlign: "right" }}>{formatDate(appointment.appointmentDate)}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Vehicle Info & Requests */}
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div>
              <h3 style={{ fontSize: "15px", fontWeight: 750, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.5px", marginBottom: "14px" }}>
                Thông tin phương tiện
              </h3>
              <div style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Biển số xe:</span>
                  <strong style={{ color: "var(--text-main)", fontFamily: "monospace", letterSpacing: "0.5px" }}>{appointment.licensePlate}</strong>
                </div>
                {vehicle && (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                      <span style={{ color: "var(--text-muted)" }}>Hãng & Mẫu xe:</span>
                      <strong style={{ color: "var(--text-main)" }}>{vehicle.brandName} {vehicle.model}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                      <span style={{ color: "var(--text-muted)" }}>Năm sản xuất:</span>
                      <strong style={{ color: "var(--text-main)" }}>{vehicle.year}</strong>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", borderTop: "1px solid var(--border)", paddingTop: "12px", marginTop: "4px" }}>
                      <span style={{ color: "var(--text-muted)" }}>Chi tiết phương tiện:</span>
                      <Link to={`/admin/vehicles/${vehicle.id}`} style={{ color: "var(--primary)", fontWeight: 600, textDecoration: "underline" }}>Xem hồ sơ xe</Link>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: "15px", fontWeight: 750, textTransform: "uppercase", color: "var(--text-muted)", letterSpacing: "0.5px", marginBottom: "14px" }}>
                Nội dung yêu cầu & Ghi chú
              </h3>
              <div style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "16px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                <div style={{ fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)", display: "block", marginBottom: "6px" }}>Yêu cầu sửa chữa:</span>
                  <div style={{ color: "var(--text-main)", fontWeight: 550, background: "var(--bg-card)", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", minHeight: "60px", whiteSpace: "pre-line" }}>
                    {appointment.serviceRequest}
                  </div>
                </div>
                <div style={{ fontSize: "14px" }}>
                  <span style={{ color: "var(--text-muted)", display: "block", marginBottom: "6px" }}>Ghi chú nội bộ:</span>
                  <div style={{ color: "var(--text-secondary)", fontStyle: appointment.note ? "normal" : "italic", background: "var(--bg-card)", padding: "10px 12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", minHeight: "40px", whiteSpace: "pre-line" }}>
                    {appointment.note || "Không có ghi chú thêm."}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppointmentDetail;
