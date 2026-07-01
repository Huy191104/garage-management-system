import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import vehicleService from "../../../shared/services/vehicleService";
import { useToast } from "../../../shared/components/common/Toast";

function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { loadVehicle(); }, []);

  const loadVehicle = async () => {
    setLoading(true);
    try {
      const res = await vehicleService.getById(id);
      setVehicle(res.data.data);
    } catch (err) {
      showToast("Lỗi", "Không thể tải chi tiết thông tin xe.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải chi tiết xe...</p></div>
  );
  if (!vehicle) return (
    <div style={{ textAlign: "center", padding: "60px 24px" }}>
      <p style={{ color: "var(--text-main)", fontWeight: 700 }}>Không tìm thấy xe</p>
      <button className="btn-secondary" style={{ marginTop: "16px" }} onClick={() => navigate("/admin/vehicles")}>Quay lại danh sách</button>
    </div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/vehicles">Danh sách xe</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Xe #${vehicle.id}</span>
      </div>

      {/* Hero */}
      <div className="detail-hero">
        <div className="detail-avatar" style={{ background: "linear-gradient(135deg,#1a1a2e,#0f3460)", borderRadius: "var(--radius-lg)", fontSize: "24px" }}>
          🚗
        </div>
        <div className="detail-hero-info">
          <div className="detail-hero-name" style={{ fontFamily: "monospace", letterSpacing: "2px" }}>{vehicle.licensePlate}</div>
          <div className="detail-hero-sub">{vehicle.brandName} {vehicle.model} · {vehicle.year}</div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
          <button className="btn-secondary" onClick={() => navigate("/admin/vehicles")}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            Quay lại
          </button>
          <Link className="btn-primary" to={`/admin/vehicles/edit/${id}`}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Chỉnh sửa thông số
          </Link>
        </div>
      </div>

      {/* Vehicle Info */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
          <span className="detail-section-title">Thông số kỹ thuật xe</span>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Mã số xe</div>
            <div className="detail-value" style={{ fontWeight: 700 }}>#{vehicle.id}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Biển số xe</div>
            <div className="detail-value highlight" style={{ fontFamily: "monospace", letterSpacing: "1px" }}>{vehicle.licensePlate}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Hãng xe</div>
            <div className="detail-value">
              <span style={{ display: "inline-flex", padding: "3px 10px", background: "var(--primary-light)", color: "var(--primary-hover)", borderRadius: "9999px", fontWeight: 700, fontSize: "13px" }}>{vehicle.brandName}</span>
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Mẫu xe</div>
            <div className="detail-value" style={{ fontWeight: 600 }}>{vehicle.model}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Năm sản xuất</div>
            <div className="detail-value" style={{ fontWeight: 600 }}>{vehicle.year}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Chủ xe đăng ký</div>
            <div className="detail-value" style={{ fontWeight: 500 }}>{vehicle.customerName || <span className="muted">Chưa chỉ định</span>}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VehicleDetail;