import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import repairOrderServiceDetailService from "../../../shared/services/repairOrderServiceDetailService";
import repairOrderPartService from "../../../shared/services/repairOrderPartService";
import vehicleService from "../../../shared/services/vehicleService";
import { useToast } from "../../../shared/components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function RepairOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [services, setServices] = useState([]);
  const [parts, setParts] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [orderRes, serviceRes, partRes] = await Promise.all([
        repairOrderService.getById(id),
        repairOrderServiceDetailService.getAll(),
        repairOrderPartService.getAll(),
      ]);

      const orderData = orderRes.data.data;
      setOrder(orderData);
      setServices((serviceRes.data.data || []).filter((item) => item.repairOrderId == id));
      setParts((partRes.data.data || []).filter((item) => item.repairOrderId == id));

      if (orderData && orderData.vehicleId) {
        try {
          const vehRes = await vehicleService.getById(orderData.vehicleId);
          setCustomerName(vehRes.data.data?.customerName || "—");
        } catch (vehErr) {
          console.error("Không thể tải thông tin chủ xe", vehErr);
        }
      }
    } catch (err) {
      showToast("Lỗi", "Không thể tải chi tiết danh sách liên kết phiếu sửa chữa.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Compute total prices
  const servicesTotal = services.reduce((sum, s) => sum + Number(s.totalPrice || 0), 0);
  const partsTotal = parts.reduce((sum, p) => sum + Number(p.totalPrice || 0), 0);
  const grandTotal = servicesTotal + partsTotal;

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải chi tiết phiếu sửa chữa...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div style={{ textAlign: "center", padding: "60px 24px" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--danger-light)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", color: "var(--danger)" }}>
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        </div>
        <p style={{ color: "var(--text-main)", fontWeight: 700, fontSize: "16px" }}>Không tìm thấy phiếu sửa chữa</p>
        <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: 6, marginBottom: 20 }}>
          Phiếu sửa chữa này có thể đã bị xóa hoặc ID không hợp lệ.
        </p>
        <button className="btn-secondary" onClick={() => navigate("/admin/repair-orders")}>
          Quay lại danh sách phiếu sửa chữa
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/repair-orders">Phiếu sửa chữa</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Chi tiết phiếu #{order.id}</span>
      </div>

      {/* Detail Hero Card */}
      <div className="detail-hero">
        <div className="detail-avatar" style={{ background: "linear-gradient(135deg, var(--primary), #ff8a40)" }}>
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        </div>
        <div className="detail-hero-info">
          <div className="detail-hero-name">Phiếu sửa chữa #{order.id}</div>
          <div className="detail-hero-sub">Biển số xe: <strong style={{ color: "var(--text-main)" }}>{order.licensePlate}</strong></div>
        </div>
        <div style={{ display: "flex", gap: "10px", flexShrink: 0 }}>
          <button className="btn-secondary" onClick={() => navigate("/admin/repair-orders")}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Quay lại
          </button>
          <Link className="btn-primary" to={`/admin/repair-orders/edit/${order.id}`}>
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Chỉnh sửa thông tin
          </Link>
        </div>
      </div>

      {/* Order Info Section */}
      <div className="detail-section">
        <div className="detail-section-header">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="detail-section-title">Thông tin phiếu sửa chữa</span>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Biển số xe</div>
            <div className="detail-value highlight">{order.licensePlate}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Chủ xe / Khách hàng</div>
            <div className="detail-value highlight">{customerName || "—"}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Kỹ thuật viên phụ trách</div>
            <div className="detail-value" style={{ fontWeight: 600 }}>{order.staffName || "Chưa gán"}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Trạng thái phiếu</div>
            <div className="detail-value">
              <span className={`badge ${order.status === "DONE" ? "success" : order.status === "PROCESSING" ? "warning" : "info"}`}>
                {order.status === "DONE" ? "HOÀN THÀNH" : order.status === "PROCESSING" ? "ĐANG SỬA CHỮA" : "CHỜ XỬ LÝ"}
              </span>
            </div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Ngày lập phiếu</div>
            <div className="detail-value">{order.createdDate ? new Date(order.createdDate).toLocaleString("vi-VN") : "—"}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Ngày hẹn trả</div>
            <div className="detail-value">{order.expectedDate ? new Date(order.expectedDate).toLocaleString("vi-VN") : "—"}</div>
          </div>
          <div className="detail-item" style={{ gridColumn: "span 2" }}>
            <div className="detail-label">Tổng chi phí phát sinh</div>
            <div className="detail-value" style={{ fontWeight: 700, fontSize: "16px", color: "var(--success)" }}>{formatCurrency(grandTotal)}</div>
          </div>
        </div>
      </div>

      {/* Services and Parts Section */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", gap: "24px" }}>
        
        {/* Services mapping */}
        <div className="detail-section" style={{ margin: 0, display: "flex", flexDirection: "column" }}>
          <div className="detail-section-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)", paddingBottom: "12px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
              </svg>
              <span className="detail-section-title">Công việc & Dịch vụ sửa chữa</span>
            </div>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)" }}>Tổng: {formatCurrency(servicesTotal)}</span>
          </div>

          <div className="table-wrap" style={{ marginTop: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tên dịch vụ</th>
                  <th style={{ textAlign: "right" }}>Đơn giá</th>
                </tr>
              </thead>
              <tbody>
                {services.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.serviceName}</td>
                    <td style={{ textAlign: "right", fontWeight: 600, color: "var(--text-main)" }}>{formatCurrency(item.totalPrice)}</td>
                  </tr>
                ))}
                {services.length === 0 && (
                  <tr>
                    <td colSpan="2" style={{ textAlign: "center", color: "var(--text-muted)", padding: "24px" }}>
                      Chưa gán dịch vụ nào cho phiếu này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Parts mapping */}
        <div className="detail-section" style={{ margin: 0, display: "flex", flexDirection: "column" }}>
          <div className="detail-section-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)", paddingBottom: "12px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
              <span className="detail-section-title">Phụ tùng thay thế gán vào</span>
            </div>
            <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)" }}>Tổng: {formatCurrency(partsTotal)}</span>
          </div>

          <div className="table-wrap" style={{ marginTop: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tên phụ tùng</th>
                  <th style={{ textAlign: "center" }}>SL</th>
                  <th style={{ textAlign: "right" }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {parts.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 500 }}>{item.partName}</td>
                    <td style={{ textAlign: "center" }}>
                      <span className="badge info" style={{ fontWeight: 600 }}>{item.quantity}</span>
                    </td>
                    <td style={{ textAlign: "right", fontWeight: 600, color: "var(--text-main)" }}>{formatCurrency(item.totalPrice)}</td>
                  </tr>
                ))}
                {parts.length === 0 && (
                  <tr>
                    <td colSpan="3" style={{ textAlign: "center", color: "var(--text-muted)", padding: "24px" }}>
                      Chưa gán phụ tùng nào cho phiếu này.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

export default RepairOrderDetail;