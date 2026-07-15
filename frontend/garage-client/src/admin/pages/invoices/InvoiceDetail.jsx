import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import invoiceService from "../../../shared/services/invoiceService";
import { useToast } from "../../../shared/components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await invoiceService.getById(id);
      setInvoice(res.data.data);
    } catch (err) {
      showToast("Lỗi", "Không thể tải chi tiết hóa đơn.", "error");
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "UNPAID": return "Chưa thanh toán";
      case "PAID": return "Đã thanh toán";
      default: return status;
    }
  };

  const getPaymentMethodLabel = (method) => {
    switch (method) {
      case "CASH": return "Tiền mặt";
      case "BANK": return "Chuyển khoản";
      case "VNPAY": return "Cổng VNPAY";
      default: return method;
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải chi tiết hóa đơn...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--danger-light)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "var(--danger)" }}>
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <p style={{ color: "var(--text-main)", fontWeight: 700, fontSize: "16px" }}>Không tìm thấy hóa đơn</p>
        <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: 6, marginBottom: 20 }}>
          Hóa đơn này có thể đã bị xóa hoặc mã ID không hợp lệ.
        </p>
        <button className="btn-secondary" onClick={() => navigate("/admin/invoices")}>
          Quay lại danh sách hóa đơn
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/invoices">Hóa đơn</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Chi tiết hóa đơn #{invoice.id}</span>
      </div>

      {/* Detail Hero Card */}
      <div className="detail-hero">
        <div className="detail-avatar" style={{ background: "linear-gradient(135deg, var(--success), #20c997)" }}>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <div className="detail-hero-info">
          <div className="detail-hero-name">Hóa đơn thanh toán #{invoice.id}</div>
          <div className="detail-hero-sub">Tham chiếu sửa chữa: <Link to={`/admin/repair-orders/detail/${invoice.repairOrderId}`} style={{ color: "var(--primary)", fontWeight: 700, textDecoration: "none" }}>Phiếu sửa chữa #{invoice.repairOrderId}</Link></div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
          <button className="btn-secondary" onClick={() => navigate("/admin/invoices")}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Quay lại
          </button>
        </div>
      </div>

      {/* Invoice Receipt Detail Section */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
            <line x1="12" y1="4" x2="12" y2="20" />
          </svg>
          <span className="detail-section-title">Chi tiết thanh toán</span>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Mã hóa đơn</div>
            <div className="detail-value highlight">#{invoice.id}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Mã phiếu sửa chữa</div>
            <div className="detail-value" style={{ fontWeight: 600 }}>
              <Link to={`/admin/repair-orders/detail/${invoice.repairOrderId}`} style={{ color: "var(--primary)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                Phiếu sửa chữa #{invoice.repairOrderId}
              </Link>
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Chi phí dịch vụ / nhân công</div>
            <div className="detail-value" style={{ fontWeight: 500, color: "var(--text-main)" }}>{formatCurrency(invoice.serviceAmount)}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Chi phí phụ tùng thay thế</div>
            <div className="detail-value" style={{ fontWeight: 500, color: "var(--text-main)" }}>{formatCurrency(invoice.partAmount)}</div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Mã giảm giá áp dụng</div>
            <div className="detail-value" style={{ fontWeight: 600, color: "var(--primary)", fontFamily: "monospace" }}>
              {invoice.discountCode ? invoice.discountCode : "Không áp dụng"}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Số tiền được giảm chiết khấu</div>
            <div className="detail-value" style={{ fontWeight: 500, color: "var(--danger)" }}>
              {invoice.discountAmount && invoice.discountAmount > 0 ? `-${formatCurrency(invoice.discountAmount)}` : "0 ₫"}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Tổng tiền thanh toán</div>
            <div className="detail-value" style={{ fontWeight: 700, color: "var(--success)", fontSize: "16px" }}>
              {formatCurrency(invoice.totalAmount)}
            </div>
          </div>

          <div className="detail-item">
            <div className="detail-label">Phương thức thanh toán</div>
            <div className="detail-value" style={{ fontWeight: 600 }}>{getPaymentMethodLabel(invoice.paymentMethod)}</div>
          </div>

          <div className="detail-item" style={{ gridColumn: "span 2" }}>
            <div className="detail-label">Trạng thái</div>
            <div className="detail-value" style={{ marginTop: "4px" }}>
              <span className={`badge ${invoice.status === "PAID" ? "success" : "danger"}`} style={{ fontWeight: 700, fontSize: "12px", padding: "5px 12px" }}>
                {getStatusLabel(invoice.status)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InvoiceDetail;