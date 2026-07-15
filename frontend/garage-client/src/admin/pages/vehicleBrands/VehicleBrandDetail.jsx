import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import { useToast } from "../../../shared/components/common/Toast";

function VehicleBrandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [brand, setBrand] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => { loadBrand(); }, []);

  const loadBrand = async () => {
    setLoading(true);
    try {
      const res = await vehicleBrandService.getById(id);
      setBrand(res.data.data);
    } catch (err) {
      showToast("Lỗi", "Không thể tải chi tiết hãng xe.", "error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải chi tiết hãng xe...</p></div>
  );

  if (!brand) return (
    <div style={{ textAlign: "center", padding: "60px 24px" }}>
      <p style={{ color: "var(--text-main)", fontWeight: 700, fontSize: "16px" }}>Không tìm thấy hãng xe</p>
      <button className="btn-secondary" style={{ marginTop: "16px" }} onClick={() => navigate("/admin/vehicle-brands")}>Quay lại danh sách</button>
    </div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/vehicle-brands">Hãng xe</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Hãng xe #${brand.id}</span>
      </div>

      {/* Hero */}
      <div className="detail-hero">
        {brand.imageUrl ? (
          <div className="detail-avatar" style={{ background: "#fff", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", display: "flex", alignItems: "center", justifyContent: "center", padding: "4px" }}>
            <img src={brand.imageUrl} alt={brand.name} style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: "var(--radius-lg)" }} />
          </div>
        ) : (
          <div className="detail-avatar" style={{ background: "linear-gradient(135deg,var(--primary),#ff8a40)", borderRadius: "var(--radius-lg)", fontSize: "28px" }}>
            {(brand.name || "?").charAt(0).toUpperCase()}
          </div>
        )}
        <div className="detail-hero-info">
          <div className="detail-hero-name">{brand.name}</div>
          <div className="detail-hero-sub">Mã hãng xe #{brand.id}</div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
          <button className="btn-secondary" onClick={() => navigate("/admin/vehicle-brands")}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            Quay lại
          </button>
          <Link className="btn-primary" to={`/admin/vehicle-brands/edit/${id}`}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            Chỉnh sửa hãng xe
          </Link>
        </div>
      </div>

      {/* Info Section */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M5.5 12h13"/><path d="M12 5.5v13"/></svg>
          <span className="detail-section-title">Thông tin hãng xe</span>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Mã hãng xe</div>
            <div className="detail-value" style={{ fontWeight: 700 }}>#{brand.id}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Tên hãng xe</div>
            <div className="detail-value highlight">{brand.name}</div>
          </div>
          <div className="detail-item" style={{ gridColumn: "1 / -1" }}>
            <div className="detail-label">Đường dẫn hình ảnh (URL)</div>
            <div className="detail-value" style={{ wordBreak: "break-all" }}>{brand.imageUrl || "Chưa cung cấp hình ảnh"}</div>
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          <span className="detail-section-title">Mô tả / Hồ sơ</span>
        </div>
        <div style={{ padding: "20px" }}>
          {brand.description
            ? <p style={{ fontSize: "14px", color: "var(--text-main)", lineHeight: 1.6 }}>{brand.description}</p>
            : <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)" }}><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span style={{ fontSize: "13px" }}>Chưa cung cấp mô tả cho hãng xe này.</span></div>
          }
        </div>
      </div>
    </div>
  );
}

export default VehicleBrandDetail;