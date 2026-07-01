import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import customerService from "../../../shared/services/customerService";
import { useToast } from "../../../shared/components/common/Toast";

function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    loadCustomer();
  }, []);

  const loadCustomer = async () => {
    setLoading(true);
    try {
      const res = await customerService.getById(id);
      setCustomer(res.data.data);
    } catch (err) {
      showToast("Lỗi", "Không thể tải thông tin khách hàng.", "error");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name = "") =>
    name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>
          Đang tải hồ sơ khách hàng...
        </p>
      </div>
    );
  }

  if (!customer) {
    return (
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--danger-light)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "var(--danger)" }}>
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <p style={{ color: "var(--text-main)", fontWeight: 700, fontSize: "16px" }}>Không tìm thấy khách hàng</p>
        <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: 6, marginBottom: 20 }}>
          Hồ sơ khách hàng này có thể đã bị xóa hoặc ID không hợp lệ.
        </p>
        <button className="btn-secondary" onClick={() => navigate("/admin/customers")}>
          Quay lại danh sách khách hàng
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/customers">Khách hàng</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
        <span className="breadcrumb-current">Khách hàng #{customer.id}</span>
      </div>

      {/* Profile Hero Card */}
      <div className="detail-hero">
        <div className="detail-avatar">
          {getInitials(customer.fullName)}
        </div>
        <div className="detail-hero-info">
          <div className="detail-hero-name">{customer.fullName}</div>
          <div className="detail-hero-sub">Mã khách hàng #{customer.id}</div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
          <button className="btn-secondary" onClick={() => navigate("/admin/customers")}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Quay lại
          </button>
          <Link className="btn-primary" to={`/admin/customers/edit/${id}`}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Chỉnh sửa thông tin
          </Link>
        </div>
      </div>

      {/* Contact Information Section */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.65 3.42 2 2 0 0 1 3.64 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.34 6.34l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span className="detail-section-title">Thông tin liên hệ</span>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Họ và tên</div>
            <div className="detail-value highlight">{customer.fullName}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Số điện thoại</div>
            <div className="detail-value" style={{ fontFamily: "monospace", fontSize: "15px" }}>
              {customer.phone}
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Địa chỉ Email</div>
            <div className="detail-value">
              {customer.email ? (
                <a href={`mailto:${customer.email}`} style={{ color: "var(--primary)", textDecoration: "none" }}>
                  {customer.email}
                </a>
              ) : (
                <span className="muted">Chưa cung cấp</span>
              )}
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Khách hàng từ ngày</div>
            <div className="detail-value">
              {customer.createdAt
                ? new Date(customer.createdAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "long", year: "numeric" })
                : <span className="muted">Không rõ</span>}
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Tài khoản trực tuyến</div>
            <div className="detail-value">
              {customer.username ? (
                <span className="badge success" style={{ background: "rgba(16, 185, 129, 0.15)", color: "#10b981", padding: "4px 8px", borderRadius: "4px", border: "1px solid rgba(16, 185, 129, 0.3)", display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981" }} />
                  {customer.username}
                </span>
              ) : (
                <span className="muted" style={{ fontSize: "13px" }}>Chưa cấp tài khoản</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Address Section */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="detail-section-title">Địa chỉ</span>
        </div>
        <div style={{ padding: "20px" }}>
          {customer.address ? (
            <p style={{ fontSize: "14px", color: "var(--text-main)", lineHeight: 1.6 }}>
              {customer.address}
            </p>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "var(--text-muted)" }}>
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span style={{ fontSize: "13px" }}>Chưa cung cấp địa chỉ cho khách hàng này.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomerDetail;