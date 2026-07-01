import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import vehicleService from "../../../shared/services/vehicleService";
import { useToast } from "../../../shared/components/common/Toast";

function RepairTracking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const plateParam = searchParams.get("plate");
  const { showToast } = useToast();

  const [query, setQuery] = useState(plateParam || "");
  const [searching, setSearching] = useState(false);
  const [repairOrders, setRepairOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadOrderDetail = async (orderId) => {
    setLoadingDetail(true);
    try {
      const res = await repairOrderService.getById(orderId);
      setSelectedOrder(res.data.data);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải chi tiết phiếu sửa chữa.", "error");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSearch = async (searchKey) => {
    setSearching(true);
    setRepairOrders([]);
    setSelectedOrder(null);
    try {
      // 1. Fetch all repair orders
      const res = await repairOrderService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } }));
      const allOrders = res.data.data || [];

      // 2. Filter orders
      // Check if searchKey matches order ID directly
      let matchedOrders = allOrders.filter(o => String(o.id) === searchKey);

      if (matchedOrders.length === 0) {
        // Find vehicle matching searchKey (license plate)
        const vehRes = await vehicleService.getAll({ keyword: searchKey }).catch(() => ({ data: { data: [] } }));
        const matchedVehicles = vehRes.data.data || [];
        const vehicleIds = matchedVehicles.map(v => v.id);

        matchedOrders = allOrders.filter(o => 
          vehicleIds.includes(o.vehicleId) || 
          (o.licensePlate && o.licensePlate.toLowerCase().includes(searchKey.toLowerCase()))
        );
      }

      // Sort by newest
      matchedOrders.sort((a, b) => b.id - a.id);
      setRepairOrders(matchedOrders);

      if (matchedOrders.length > 0) {
        loadOrderDetail(matchedOrders[0].id);
      } else {
        showToast("Thông báo", "Không tìm thấy thông tin sửa chữa cho từ khóa này.", "info");
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Đã xảy ra sự cố khi tìm kiếm phiếu sửa chữa.", "error");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    if (plateParam) {
      const timer = setTimeout(() => {
        handleSearch(plateParam);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [plateParam]);

  const handleSearchClick = (e) => {
    e.preventDefault();
    if (!query.trim()) {
      showToast("Lỗi", "Vui lòng nhập biển số xe hoặc mã phiếu sửa chữa.", "error");
      return;
    }
    setSearchParams({ plate: query.trim() });
    handleSearch(query.trim());
  };

  const getStatusText = (status) => {
    switch (status) {
      case "PENDING": return "Chờ tiếp nhận";
      case "WAITING": return "Chờ sửa chữa";
      case "PROCESSING": return "Đang sửa chữa";
      case "DONE": return "Đã sửa xong";
      case "COMPLETED": return "Hoàn tất";
      case "PAID": return "Đã thanh toán";
      case "CANCELLED": return "Đã hủy";
      default: return status || "Chưa rõ";
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case "PENDING": return 1;
      case "WAITING": return 2;
      case "PROCESSING": return 3;
      case "DONE": case "COMPLETED": case "PAID": return 4;
      default: return 1;
    }
  };

  return (
    <div className="repair-tracking-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Theo Dõi Tiến Độ Sửa Chữa</h1>
          <p>Nhập biển số xe hoặc mã phiếu của bạn để xem quy trình sửa chữa theo thời gian thực</p>
        </div>
      </div>

      <div className="portal-container">
        {/* Search Box */}
        <div className="search-bar-wrap-client">
          <form onSubmit={handleSearchClick} className="search-form-client">
            <input
              type="text"
              placeholder="Nhập biển số xe (Ví dụ: 30F-12345) hoặc mã phiếu hẹn..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" disabled={searching} className="btn-search-tracking">
              {searching ? "Đang tra cứu..." : "Tra cứu tiến độ"}
            </button>
          </form>
        </div>

        {/* Layout: Sidebar with list of orders + Main content detail */}
        {repairOrders.length > 0 && (
          <div className="tracking-workspace">
            <aside className="orders-sidebar">
              <h3>Lịch sử sửa chữa</h3>
              <div className="sidebar-orders-list">
                {repairOrders.map(o => (
                  <div
                    key={o.id}
                    className={`sidebar-order-item ${selectedOrder?.id === o.id ? "active" : ""}`}
                    onClick={() => loadOrderDetail(o.id)}
                  >
                    <div className="order-item-top">
                      <span className="order-item-id">Phiếu #{o.id}</span>
                      <span className={`badge ${o.status === "DONE" || o.status === "COMPLETED" || o.status === "PAID" ? "success" : o.status === "PENDING" ? "warning" : "info"}`}>
                        {getStatusText(o.status)}
                      </span>
                    </div>
                    <div className="order-item-bottom">
                      <span>Xe: <strong>{o.licensePlate || "Chi tiết"}</strong></span>
                      <span>Ngày: {new Date(o.createdDate).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            <main className="order-tracking-main-detail">
              {loadingDetail ? (
                <div className="detail-loader">
                  <div className="spinner"></div>
                  <p>Đang tải chi tiết tiến trình...</p>
                </div>
              ) : selectedOrder ? (
                <div className="detail-content-wrap">
                  {/* Summary Card */}
                  <div className="detail-summary-header">
                    <div>
                      <h2>Chi tiết phiếu sửa chữa #{selectedOrder.id}</h2>
                      <p className="license-plate-big">Biển số: {selectedOrder.licensePlate || selectedOrder.vehicleLicensePlate}</p>
                    </div>
                    <div className="total-amount-large">
                      <span>Tổng chi phí dự kiến</span>
                      <h3>{Number(selectedOrder.totalAmount || 0).toLocaleString("vi-VN")}đ</h3>
                    </div>
                  </div>

                  {/* Visual Stepper */}
                  <div className="timeline-stepper">
                    <div className={`step-item ${getStatusStep(selectedOrder.status) >= 1 ? "active" : ""}`}>
                      <div className="step-number">1</div>
                      <div className="step-label">Tiếp nhận xe</div>
                    </div>
                    <div className={`step-item ${getStatusStep(selectedOrder.status) >= 2 ? "active" : ""}`}>
                      <div className="step-number">2</div>
                      <div className="step-label">Lập phương án</div>
                    </div>
                    <div className={`step-item ${getStatusStep(selectedOrder.status) >= 3 ? "active" : ""}`}>
                      <div className="step-number">3</div>
                      <div className="step-label">Đang sửa chữa</div>
                    </div>
                    <div className={`step-item ${getStatusStep(selectedOrder.status) >= 4 ? "active" : ""}`}>
                      <div className="step-number">4</div>
                      <div className="step-label">Bàn giao & Thanh toán</div>
                    </div>
                  </div>

                  {/* Basic Info */}
                  <div className="details-info-grid">
                    <div className="info-block">
                      <h4>Thông tin phương tiện</h4>
                      <p><strong>Hãng xe:</strong> {selectedOrder.brandName}</p>
                      <p><strong>Mẫu xe:</strong> {selectedOrder.model}</p>
                      <p><strong>Chủ xe:</strong> {selectedOrder.customerName}</p>
                    </div>
                    <div className="info-block">
                      <h4>Thông tin tiến độ</h4>
                      <p><strong>Ngày bắt đầu:</strong> {new Date(selectedOrder.createdDate).toLocaleString("vi-VN")}</p>
                      <p><strong>Hẹn trả xe:</strong> {new Date(selectedOrder.expectedDate).toLocaleString("vi-VN")}</p>
                      <p><strong>Kỹ thuật viên:</strong> {selectedOrder.staffName || "Chưa phân công"}</p>
                    </div>
                  </div>

                  {/* Services & Parts Accordion / Sections */}
                  <div className="order-items-sections">
                    {/* Services Done */}
                    <div className="items-section">
                      <h3>Danh mục dịch vụ sửa chữa</h3>
                      {selectedOrder.services && selectedOrder.services.length > 0 ? (
                        <table className="items-table-client">
                          <thead>
                            <tr>
                              <th>Tên dịch vụ</th>
                              <th>Đơn giá</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedOrder.services.map((s, idx) => (
                              <tr key={idx}>
                                <td>{s.serviceName}</td>
                                <td>{Number(s.price).toLocaleString("vi-VN")}đ</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="no-items-msg">Chưa chỉ định danh mục dịch vụ sửa chữa.</p>
                      )}
                    </div>

                    {/* Parts Used */}
                    <div className="items-section">
                      <h3>Phụ tùng thay thế</h3>
                      {selectedOrder.parts && selectedOrder.parts.length > 0 ? (
                        <table className="items-table-client">
                          <thead>
                            <tr>
                              <th>Tên phụ tùng</th>
                              <th>Số lượng</th>
                              <th>Đơn giá</th>
                              <th>Thành tiền</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedOrder.parts.map((p, idx) => (
                              <tr key={idx}>
                                <td>{p.partName}</td>
                                <td>{p.quantity} {p.unit}</td>
                                <td>{Number(p.price).toLocaleString("vi-VN")}đ</td>
                                <td>{Number(p.price * p.quantity).toLocaleString("vi-VN")}đ</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="no-items-msg">Chưa sử dụng phụ tùng thay thế.</p>
                      )}
                    </div>

                    {/* Notes */}
                    {selectedOrder.note && (
                      <div className="items-section note-section">
                        <h3>Ghi chú sửa chữa</h3>
                        <p className="note-box-val">{selectedOrder.note}</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </main>
          </div>
        )}
      </div>

      <style>{`
        .repair-tracking-portal-page {
          background: var(--bg-subtle);
          padding-bottom: 80px;
          min-height: 600px;
          font-family: 'Inter', sans-serif;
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
        .portal-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 24px 0 24px;
        }
        .search-bar-wrap-client {
          max-width: 700px;
          margin: 0 auto 40px auto;
        }
        .search-form-client {
          display: flex;
          gap: 10px;
          background: var(--bg-card);
          padding: 8px;
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-sm);
        }
        @media (max-width: 576px) {
          .search-form-client {
            flex-direction: column;
            background: transparent;
            border: none;
            box-shadow: none;
            padding: 0;
          }
        }
        .search-form-client input {
          flex: 1;
          border: none;
          padding: 12px 16px;
          font-size: 15px;
          outline: none;
          background: transparent;
          color: var(--text-main);
        }
        @media (max-width: 576px) {
          .search-form-client input {
            background: var(--bg-card);
            border: 1px solid var(--border);
            border-radius: var(--radius-md);
          }
        }
        .btn-search-tracking {
          background: var(--primary);
          color: #fff;
          border: none;
          padding: 12px 24px;
          font-weight: 700;
          font-size: 14px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
        }
        .btn-search-tracking:hover {
          background: var(--primary-hover);
        }
        
        .tracking-workspace {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 30px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }
        @media (max-width: 992px) {
          .tracking-workspace {
            grid-template-columns: 1fr;
          }
        }
        .orders-sidebar {
          background: var(--bg-subtle);
          border-right: 1px solid var(--border);
          padding: 24px;
        }
        .orders-sidebar h3 {
          font-size: 15px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
          margin-bottom: 20px;
        }
        .sidebar-orders-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .sidebar-order-item {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 14px;
          cursor: pointer;
          transition: var(--transition);
        }
        .sidebar-order-item:hover {
          border-color: var(--primary);
        }
        .sidebar-order-item.active {
          border-color: var(--primary);
          background: var(--primary-mid);
        }
        .order-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .order-item-id {
          font-weight: 700;
          font-size: 14px;
          color: var(--text-main);
        }
        .order-item-bottom {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 12px;
          color: var(--text-secondary);
        }

        .order-tracking-main-detail {
          padding: 30px;
        }
        .detail-loader {
          text-align: center;
          padding: 60px 0;
        }
        .detail-loader .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        .detail-summary-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px solid var(--border);
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        @media (max-width: 576px) {
          .detail-summary-header {
            flex-direction: column;
            gap: 16px;
          }
        }
        .detail-summary-header h2 {
          font-size: 22px;
          font-weight: 800;
          color: var(--text-main);
        }
        .license-plate-big {
          font-size: 16px;
          font-weight: 600;
          color: var(--primary);
          margin-top: 4px;
        }
        .total-amount-large {
          text-align: right;
        }
        @media (max-width: 576px) {
          .total-amount-large {
            text-align: left;
          }
        }
        .total-amount-large span {
          font-size: 12px;
          color: var(--text-muted);
        }
        .total-amount-large h3 {
          font-size: 24px;
          font-weight: 800;
          color: var(--text-main);
        }

        /* Stepper styles */
        .timeline-stepper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
          position: relative;
        }
        .timeline-stepper::before {
          content: '';
          position: absolute;
          top: 15px;
          left: 40px;
          right: 40px;
          height: 3px;
          background: var(--border);
          z-index: 1;
        }
        .step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          z-index: 2;
          flex: 1;
        }
        .step-number {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--border);
          color: var(--text-muted);
          font-weight: 700;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
        }
        .step-label {
          font-size: 12px;
          font-weight: 600;
          color: var(--text-muted);
          text-align: center;
        }
        .step-item.active .step-number {
          background: var(--primary);
          color: #fff;
          box-shadow: var(--shadow-primary);
        }
        .step-item.active .step-label {
          color: var(--text-main);
        }

        .details-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          background: var(--bg-subtle);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 20px;
          margin-bottom: 30px;
        }
        @media (max-width: 576px) {
          .details-info-grid {
            grid-template-columns: 1fr;
          }
        }
        .info-block h4 {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 12px;
          border-left: 3px solid var(--primary);
          padding-left: 8px;
        }
        .info-block p {
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        .info-block p strong {
          color: var(--text-main);
        }

        .order-items-sections {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .items-section h3 {
          font-size: 15px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 14px;
          border-bottom: 1px solid var(--border);
          padding-bottom: 8px;
        }
        .items-table-client {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .items-table-client th {
          text-align: left;
          background: var(--bg-subtle);
          padding: 10px;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .items-table-client td {
          padding: 10px;
          border-bottom: 1px solid var(--border);
          color: var(--text-main);
        }
        .no-items-msg {
          font-size: 13px;
          color: var(--text-muted);
          font-style: italic;
        }
        .note-box-val {
          background: #fff8f5;
          border: 1px solid rgba(255, 106, 26, 0.2);
          color: #c05621;
          padding: 12px;
          border-radius: var(--radius-md);
          font-size: 13px;
          line-height: 1.5;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default RepairTracking;
