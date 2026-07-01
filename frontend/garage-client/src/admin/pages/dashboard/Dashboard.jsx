import { useEffect, useState } from "react";
import dashboardService from "../../../shared/services/dashboardService";
import partService from "../../../shared/services/partService";
import repairOrderService from "../../../shared/services/repairOrderService";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [repairOrders, setRepairOrders] = useState([]);
  const [lowStockParts, setLowStockParts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [dashboardResponse, orderResponse, partResponse] = await Promise.all([
          dashboardService.getDashboard(),
          repairOrderService.getAll(),
          partService.getAll(),
        ]);

        setDashboard(dashboardResponse.data.data);
        setRepairOrders((orderResponse.data.data || []).slice(-5).reverse());
        setLowStockParts((partResponse.data.data || []).filter((part) => Number(part.quantity) < 5));
      } catch (err) {
        setError(err.response?.data?.message || "Không thể tải dữ liệu bảng điều khiển. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const getOrderStatusLabel = (status) => {
    switch (status) {
      case "PENDING": return "Chờ xử lý";
      case "PROCESSING": return "Đang sửa chữa";
      case "COMPLETED": 
      case "DONE": return "Hoàn thành";
      case "CANCELLED": return "Đã hủy";
      default: return status;
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "300px" }}>
        <p style={{ fontSize: "16px", color: "var(--text-muted)", fontWeight: 500 }}>Đang tải thống kê bảng điều khiển...</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: "24px" }}>
        <h2 style={{ fontSize: "24px", fontWeight: 700, color: "var(--text-main)" }}>Bảng điều khiển hệ thống</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "4px" }}>
          Chào mừng quay trở lại! Dưới đây là tổng quan hoạt động và thống kê của garage.
        </p>
      </div>

      {error && <div className="error">{error}</div>}

      {/* KPI Cards */}
      <div className="dashboard-grid">
        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-title">Tổng người dùng</span>
            <span className="metric-value">{dashboard?.totalUsers ?? 0}</span>
          </div>
          <div className="metric-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-title">Tổng khách hàng</span>
            <span className="metric-value">{dashboard?.totalCustomers ?? 0}</span>
          </div>
          <div className="metric-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-info">
            <span className="metric-title">Tổng số xe</span>
            <span className="metric-value">{dashboard?.totalVehicles ?? 0}</span>
          </div>
          <div className="metric-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="3" width="15" height="13" rx="2" ry="2" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
        </div>

        <div className="metric-card warning">
          <div className="metric-info">
            <span className="metric-title">Phiếu sửa chữa</span>
            <span className="metric-value">{dashboard?.totalRepairOrders ?? 0}</span>
          </div>
          <div className="metric-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
        </div>

        <div className="metric-card success">
          <div className="metric-info">
            <span className="metric-title">Hóa đơn đã xuất</span>
            <span className="metric-value">{dashboard?.totalInvoices ?? 0}</span>
          </div>
          <div className="metric-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
              <line x1="12" y1="4" x2="12" y2="20" />
              <line x1="2" y1="12" x2="22" y2="12" />
            </svg>
          </div>
        </div>

        <div className="metric-card success" style={{ gridColumn: "span 2" }}>
          <div className="metric-info">
            <span className="metric-title">Tổng doanh thu</span>
            <span className="metric-value" style={{ color: "var(--success)" }}>
              {dashboard?.totalRevenue ? formatCurrency(dashboard.totalRevenue) : "0 ₫"}
            </span>
          </div>
          <div className="metric-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </div>
        </div>
      </div>

      {/* Status Sections */}
      <section className="panel" style={{ marginTop: "24px" }}>
        <h2>Tóm tắt trạng thái phiếu sửa chữa</h2>
        <div className="status-grid">
          <div className="status-card pending">
            <span className="status-card-label">Phiếu chờ xử lý</span>
            <span className="status-card-val">{dashboard?.pendingRepairOrders ?? 0}</span>
          </div>
          <div className="status-card processing">
            <span className="status-card-label">Phiếu đang sửa chữa</span>
            <span className="status-card-val">{dashboard?.processingRepairOrders ?? 0}</span>
          </div>
          <div className="status-card done">
            <span className="status-card-label">Phiếu đã hoàn thành</span>
            <span className="status-card-val">{dashboard?.doneRepairOrders ?? 0}</span>
          </div>
        </div>
      </section>

      {/* Main content split grids */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", gap: "24px", marginTop: "24px" }}>
        
        {/* Recent Repair Orders */}
        <section className="panel" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ margin: 0 }}>Phiếu sửa chữa gần đây</h2>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>5 phiếu gần nhất</span>
          </div>
          <div className="table-wrap" style={{ marginTop: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Xe</th>
                  <th>Kỹ thuật viên / Nhân viên</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                </tr>
              </thead>
              <tbody>
                {repairOrders.map((order) => {
                  let badgeClass = "badge info";
                  if (order.status === "DONE" || order.status === "COMPLETED") badgeClass = "badge success";
                  else if (order.status === "PROCESSING") badgeClass = "badge warning";

                  return (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 600 }}>#{order.id}</td>
                      <td>{order.licensePlate}</td>
                      <td>{order.staffName || "Chưa phân công"}</td>
                      <td>
                        <span className={badgeClass}>{getOrderStatusLabel(order.status)}</span>
                      </td>
                      <td style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                        {order.createdDate ? new Date(order.createdDate).toLocaleDateString("vi-VN") : "N/A"}
                      </td>
                    </tr>
                  );
                })}
                {repairOrders.length === 0 && (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "var(--text-muted)" }}>Chưa có phiếu sửa chữa nào được ghi nhận</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low Stock Parts */}
        <section className="panel" style={{ marginBottom: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ margin: 0 }}>Cảnh báo phụ tùng sắp hết</h2>
            <span className="badge danger" style={{ fontSize: "11px" }}>Mức cảnh báo &lt; 5</span>
          </div>
          <div className="table-wrap" style={{ marginTop: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Tên phụ tùng</th>
                  <th>Số lượng tồn</th>
                  <th>Giá bán</th>
                </tr>
              </thead>
              <tbody>
                {lowStockParts.map((part) => (
                  <tr key={part.id}>
                    <td style={{ fontWeight: 600 }}>#{part.id}</td>
                    <td style={{ fontWeight: 500 }}>{part.partName}</td>
                    <td>
                      <span className="badge danger" style={{ borderRadius: "4px", fontSize: "11px", fontWeight: "700" }}>
                        Còn {part.quantity}
                      </span>
                    </td>
                    <td>{formatCurrency(part.salePrice)}</td>
                  </tr>
                ))}
                {lowStockParts.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", color: "var(--text-muted)" }}>Tất cả phụ tùng đều đủ hàng</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}

export default Dashboard;
