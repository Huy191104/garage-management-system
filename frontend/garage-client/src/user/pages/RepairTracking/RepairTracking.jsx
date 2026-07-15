import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import repairOrderServiceDetailService from "../../../shared/services/repairOrderServiceDetailService";
import repairOrderPartService from "../../../shared/services/repairOrderPartService";
import vehicleService from "../../../shared/services/vehicleService";
import invoiceService from "../../../shared/services/invoiceService";
import paymentService from "../../../shared/services/paymentService";
import promotionService from "../../../shared/services/promotionService";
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
  const [paymentModal, setPaymentModal] = useState({ open: false, repairOrderId: null, totalAmount: 0, licensePlate: "" });
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("CASH");
  const [payingInvoice, setPayingInvoice] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoChecking, setPromoChecking] = useState(false);
  const [promoError, setPromoError] = useState("");

  const handleApplyPromoCode = async () => {
    if (!promoInput.trim()) return;
    setPromoChecking(true);
    setPromoError("");
    try {
      const res = await promotionService.getByCode(promoInput.trim(), paymentModal.repairOrderId);
      const promo = res.data.data;
      
      const today = new Date().toISOString().split("T")[0];
      if (promo.status !== "ACTIVE" || today < promo.startDate || today > promo.endDate) {
        setPromoError("Mã khuyến mãi đã hết hạn hoặc không hoạt động.");
        setAppliedPromo(null);
      } else {
        setAppliedPromo(promo);
        showToast("Thành công", `Đã áp dụng mã giảm giá ${promo.code} (Giảm ${Number(promo.discountPercentage)}%).`, "success");
      }
    } catch (err) {
      setPromoError(err.response?.data?.message || "Mã khuyến mãi không tồn tại.");
      setAppliedPromo(null);
    } finally {
      setPromoChecking(false);
    }
  };

  const loadOrderDetail = async (orderId) => {
    setLoadingDetail(true);
    try {
      const [orderRes, serviceRes, partRes, invoiceRes] = await Promise.all([
        repairOrderService.getById(orderId),
        repairOrderServiceDetailService.getAll().catch(() => ({ data: { data: [] } })),
        repairOrderPartService.getAll().catch(() => ({ data: { data: [] } })),
        invoiceService.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      const orderData = orderRes.data.data;
      const associatedServices = (serviceRes.data.data || []).filter(item => item.repairOrderId == orderId);
      const associatedParts = (partRes.data.data || []).filter(item => item.repairOrderId == orderId);
      const allInvoices = invoiceRes.data.data || [];
      const matchedInvoice = allInvoices.find(inv => Number(inv.repairOrderId) === Number(orderId));

      const servicesTotal = associatedServices.reduce((sum, s) => sum + Number(s.totalPrice || 0), 0);
      const partsTotal = associatedParts.reduce((sum, p) => sum + Number(p.totalPrice || 0), 0);
      const totalAmount = servicesTotal + partsTotal;

      setSelectedOrder({
        ...orderData,
        services: associatedServices,
        parts: associatedParts,
        totalAmount: totalAmount,
        invoice: matchedInvoice
      });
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
      // 1. Fetch all repair orders and invoices
      const [ordersRes, invoicesRes] = await Promise.all([
        repairOrderService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        invoiceService.getAll().catch(() => ({ data: { data: [] } }))
      ]);
      const allOrders = ordersRes.data.data || [];
      const allInvoices = invoicesRes.data.data || [];

      // 2. Load user and vehicles if logged in
      let allowedVehicleIds = [];
      let isGuest = true;
      
      const userStr = sessionStorage.getItem("user");
      const loggedInUser = userStr ? JSON.parse(userStr) : null;
      
      if (loggedInUser && loggedInUser.customerId) {
        isGuest = false;
        const vehicleRes = await vehicleService.getAll().catch(() => ({ data: { data: [] } }));
        const allVehicles = vehicleRes?.data?.data || [];
        const myVehicles = allVehicles.filter(v => v.customerId === loggedInUser.customerId);
        allowedVehicleIds = myVehicles.map(v => v.id);
      }

      // 3. Filter orders
      let matchedOrders = [];
      
      if (!isGuest) {
        // Customer: only see their own vehicles
        matchedOrders = allOrders.filter(o => allowedVehicleIds.includes(o.vehicleId));
        
        if (searchKey) {
          matchedOrders = matchedOrders.filter(o => 
            String(o.id) === searchKey || 
            (o.licensePlate && o.licensePlate.toLowerCase().includes(searchKey.toLowerCase()))
          );
        }
      } else {
        // Guest: must input searchKey
        if (searchKey) {
          // Filter directly from allOrders by ID or license plate (prevents 401 security redirect)
          matchedOrders = allOrders.filter(o => 
            String(o.id) === searchKey ||
            (o.licensePlate && o.licensePlate.toLowerCase().includes(searchKey.toLowerCase()))
          );
        }
      }

      // Attach invoice to matched orders
      const matchedWithInvoices = matchedOrders.map(order => {
        const inv = allInvoices.find(invoice => Number(invoice.repairOrderId) === Number(order.id));
        return {
          ...order,
          invoice: inv
        };
      });

      // Sort by newest
      matchedWithInvoices.sort((a, b) => b.id - a.id);
      setRepairOrders(matchedWithInvoices);

      if (matchedWithInvoices.length > 0) {
        loadOrderDetail(matchedWithInvoices[0].id);
      } else {
        if (searchKey || !isGuest) {
          showToast("Thông báo", "Không tìm thấy thông tin sửa chữa cho từ khóa này.", "info");
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Đã xảy ra sự cố khi tìm kiếm phiếu sửa chữa.", "error");
    } finally {
      setSearching(false);
    }
  };

  useEffect(() => {
    const userStr = sessionStorage.getItem("user");
    const loggedInUser = userStr ? JSON.parse(userStr) : null;
    
    if (plateParam) {
      const timer = setTimeout(() => {
        handleSearch(plateParam);
      }, 0);
      return () => clearTimeout(timer);
    } else if (loggedInUser) {
      const timer = setTimeout(() => {
        handleSearch("");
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

  const handleOpenPaymentModal = (order) => {
    const prevMethod = order.invoice?.paymentMethod || "CASH";
    setSelectedPaymentMethod(prevMethod);
    setPaymentModal({
      open: true,
      repairOrderId: order.id,
      totalAmount: order.totalAmount || 0,
      licensePlate: order.licensePlate || order.vehicleLicensePlate || ""
    });
    setPromoInput("");
    setAppliedPromo(null);
    setPromoError("");

    if (order.invoice?.discountCode) {
      const code = order.invoice.discountCode;
      setPromoInput(code);
      setPromoChecking(true);
      promotionService.getByCode(code, order.id)
        .then(res => {
          setAppliedPromo(res.data.data);
        })
        .catch(err => {
          console.error("Failed to restore applied promo", err);
        })
        .finally(() => {
          setPromoChecking(false);
        });
    }
  };

  const handleSubmitPayment = async () => {
    setPayingInvoice(true);
    try {
      let invoiceId = null;

      try {
        const res = await invoiceService.create({
          repairOrderId: Number(paymentModal.repairOrderId),
          paymentMethod: selectedPaymentMethod,
          status: "UNPAID",
          discountCode: appliedPromo ? appliedPromo.code : null
        });
        invoiceId = res.data.data.id;
      } catch (err) {
        const msg = err.response?.data?.message || "";
        if (msg.includes("already") || msg.includes("đã tồn tại") || err.response?.status === 409) {
          // Lấy danh sách hóa đơn và tìm hóa đơn tương ứng với phiếu sửa chữa này
          const invListRes = await invoiceService.getAll();
          const allInvoices = invListRes.data.data || [];
          const matched = allInvoices.find(inv => Number(inv.repairOrderId) === Number(paymentModal.repairOrderId));
          if (matched) {
            invoiceId = matched.id;
          } else {
            throw new Error("Không tìm thấy hóa đơn đã tồn tại cho phiếu sửa chữa này.");
          }
        } else {
          throw err;
        }
      }

      if (selectedPaymentMethod === "VNPAY") {
        // Gọi API tạo liên kết thanh toán VNPAY
        const payRes = await paymentService.createPayment(invoiceId);
        if (payRes.data && payRes.data.success) {
          const paymentUrl = payRes.data.data.paymentUrl;
          showToast("Thành công", "Đang chuyển hướng sang cổng thanh toán VNPAY...", "success");
          setPaymentModal({ open: false, repairOrderId: null, totalAmount: 0, licensePlate: "" });
          setTimeout(() => {
            window.location.href = paymentUrl;
          }, 1000);
        } else {
          showToast("Lỗi", "Không thể khởi tạo cổng thanh toán VNPAY.", "error");
        }
      } else {
        // Tiền mặt hoặc chuyển khoản tại quầy
        const activeOrderId = paymentModal.repairOrderId;
        setPaymentModal({ open: false, repairOrderId: null, totalAmount: 0, licensePlate: "" });
        showToast(
          "🏠 Đến garage để thanh toán!",
          `Hóa đơn đã được tạo thành công. Vui lòng đến GMS Garage để hoàn tất thanh toán bằng ${selectedPaymentMethod === "CASH" ? "Tiền mặt" : "Chuyển khoản"} và nhận xe.`,
          "success"
        );
        if (activeOrderId) {
          loadOrderDetail(activeOrderId);
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.message || "Không thể thực hiện yêu cầu thanh toán. Vui lòng thử lại sau.", "error");
    } finally {
      setPayingInvoice(false);
    }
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
                      <span className={`badge ${o.invoice?.status === "PAID" ? "success" : o.status === "DONE" || o.status === "COMPLETED" || o.status === "PAID" ? "success" : o.status === "PENDING" ? "warning" : "info"}`}>
                        {o.invoice?.status === "PAID" ? "Đã thanh toán" : getStatusText(o.status)}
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
                      {selectedOrder.invoice && Number(selectedOrder.invoice.discountAmount) > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2px", textAlign: "right" }}>
                          <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Chi phí gốc</span>
                          <span style={{ textDecoration: "line-through", color: "var(--text-muted)", fontSize: "14px" }}>
                            {Number(selectedOrder.totalAmount).toLocaleString("vi-VN")}đ
                          </span>
                          <span style={{ fontSize: "11px", color: "var(--danger)", fontWeight: "bold" }}>
                            Khuyến mãi ({selectedOrder.invoice.discountCode}): -{Number(selectedOrder.invoice.discountAmount).toLocaleString("vi-VN")}đ
                          </span>
                          <span style={{ fontSize: "12px", color: "var(--text-main)", fontWeight: "500", marginTop: "2px" }}>Tổng tiền thanh toán</span>
                          <h3 style={{ color: "#4ade80", margin: "0", fontSize: "22px", fontWeight: "800" }}>
                            {Number(selectedOrder.invoice.totalAmount).toLocaleString("vi-VN")}đ
                          </h3>
                        </div>
                      ) : (
                        <>
                          <span>Tổng chi phí dự kiến</span>
                          <h3>{Number(selectedOrder.totalAmount || 0).toLocaleString("vi-VN")}đ</h3>
                        </>
                      )}
                      
                      {selectedOrder.status === "DONE" && (
                        selectedOrder.invoice?.status === "PAID" ? (
                          <div className="payment-status-badge paid" style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            backgroundColor: "rgba(34, 197, 94, 0.1)",
                            color: "#4ade80",
                            border: "1px solid rgba(34, 197, 94, 0.2)",
                            padding: "8px 16px",
                            borderRadius: "8px",
                            fontSize: "13px",
                            fontWeight: "700",
                            textTransform: "uppercase",
                            marginTop: "8px"
                          }}>
                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                              <polyline points="20 6 9 17 4 12"/>
                            </svg>
                            Đã thanh toán
                          </div>
                        ) : (
                          <button
                            className="btn-pay-now"
                            onClick={() => handleOpenPaymentModal(selectedOrder)}
                            style={{ marginTop: "8px" }}
                          >
                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                              <line x1="1" y1="10" x2="23" y2="10"/>
                            </svg>
                            Thanh toán ngay
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {selectedOrder.invoice && selectedOrder.invoice.status === "UNPAID" && (selectedOrder.invoice.paymentMethod === "CASH" || selectedOrder.invoice.paymentMethod === "BANK") && (
                    <div style={{
                      backgroundColor: "rgba(245, 158, 11, 0.08)",
                      border: "1.5px solid rgba(245, 158, 11, 0.25)",
                      borderRadius: "12px",
                      padding: "16px",
                      marginTop: "16px",
                      marginBottom: "16px",
                      color: "#fbbf24",
                      fontSize: "14px",
                      lineHeight: "1.6",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "12px",
                      textAlign: "left"
                    }}>
                      <div style={{ marginTop: "2px", flexShrink: 0 }}>
                        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="12" y1="8" x2="12" y2="12"/>
                          <line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                      </div>
                      <div>
                        <strong>Thông báo thanh toán:</strong> Thông tin hóa đơn đã được gửi đến thu ngân với hình thức thanh toán hiện tại là{" "}
                        <strong style={{ textDecoration: "underline" }}>
                          {selectedOrder.invoice.paymentMethod === "CASH" ? "Tiền mặt" : "Chuyển khoản tại quầy"}
                        </strong>
                        . Hãy đến garage GMS để thanh toán hoặc nếu muốn thanh toán online hãy bấm <strong>"Thanh toán ngay"</strong> và thực hiện thanh toán lại.
                      </div>
                    </div>
                  )}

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
                                <td>{Number(s.totalPrice || s.unitPrice || 0).toLocaleString("vi-VN")}đ</td>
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
                                <td>{p.quantity}</td>
                                <td>{Number(p.unitPrice || 0).toLocaleString("vi-VN")}đ</td>
                                <td>{Number(p.totalPrice || 0).toLocaleString("vi-VN")}đ</td>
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

      {/* Payment Modal */}
      {paymentModal.open && (
        <div className="payment-modal-overlay" onClick={() => setPaymentModal({ open: false, repairOrderId: null, totalAmount: 0, licensePlate: "" })}>
          <div className="payment-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="payment-modal-header">
              <div className="payment-modal-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                  <line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
              </div>
              <div>
                <h2>Chọn phương thức thanh toán</h2>
                <p>Phiếu #{paymentModal.repairOrderId} • Xe: {paymentModal.licensePlate}</p>
              </div>
              <button className="payment-modal-close" onClick={() => setPaymentModal({ open: false, repairOrderId: null, totalAmount: 0, licensePlate: "" })}>✕</button>
            </div>

            <div className="payment-amount-display">
              <span>Tổng số tiền cần thanh toán</span>
              {appliedPromo ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                  <span style={{ textDecoration: "line-through", color: "var(--text-muted)", fontSize: "14px", fontWeight: "normal" }}>
                    {Number(paymentModal.totalAmount).toLocaleString("vi-VN")}đ
                  </span>
                  <span style={{ fontSize: "12px", color: "var(--danger)", fontWeight: "bold" }}>
                    Giảm {Number(appliedPromo.discountPercentage)}% (-{Number(paymentModal.totalAmount * appliedPromo.discountPercentage / 100).toLocaleString("vi-VN")}đ)
                  </span>
                  <strong style={{ color: "var(--success)", fontSize: "20px" }}>
                    {Number(paymentModal.totalAmount - (paymentModal.totalAmount * appliedPromo.discountPercentage / 100)).toLocaleString("vi-VN")}đ
                  </strong>
                </div>
              ) : (
                <strong>{Number(paymentModal.totalAmount).toLocaleString("vi-VN")}đ</strong>
              )}
            </div>

            <div className="payment-methods-grid">
              <button
                className={`payment-method-card ${selectedPaymentMethod === "CASH" ? "selected" : ""}`}
                onClick={() => setSelectedPaymentMethod("CASH")}
              >
                <div className="method-icon">
                  <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="6" width="20" height="12" rx="2"/>
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M6 12h.01M18 12h.01"/>
                  </svg>
                </div>
                <div className="method-name">Tiền mặt</div>
                <div className="method-desc">Thanh toán trực tiếp tại quầy</div>
                {selectedPaymentMethod === "CASH" && (
                  <div className="method-check">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </div>
                )}
              </button>

              <button
                className={`payment-method-card ${selectedPaymentMethod === "BANK" ? "selected" : ""}`}
                onClick={() => setSelectedPaymentMethod("BANK")}
              >
                <div className="method-icon">
                  <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="5" width="20" height="14" rx="2"/>
                    <line x1="2" y1="10" x2="22" y2="10"/>
                    <line x1="6" y1="15" x2="10" y2="15"/>
                    <line x1="14" y1="15" x2="18" y2="15"/>
                  </svg>
                </div>
                <div className="method-name">Chuyển khoản</div>
                <div className="method-desc">Quét mã/Chuyển khoản tại quầy</div>
                {selectedPaymentMethod === "BANK" && (
                  <div className="method-check">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </div>
                )}
              </button>

              <button
                className={`payment-method-card ${selectedPaymentMethod === "VNPAY" ? "selected" : ""}`}
                onClick={() => setSelectedPaymentMethod("VNPAY")}
              >
                <div className="method-icon">
                  <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="6" width="20" height="12" rx="2"/>
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M6 12h.01M18 12h.01"/>
                  </svg>
                </div>
                <div className="method-name">VNPAY Online</div>
                <div className="method-desc">Thẻ ATM/Ví điện tử/Mã QR</div>
                {selectedPaymentMethod === "VNPAY" && (
                  <div className="method-check">
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </div>
                )}
              </button>
            </div>

            <div className="promo-code-section" style={{ marginTop: "16px", padding: "16px", background: "rgba(30, 41, 59, 0.4)", borderRadius: "var(--radius-md)", border: "1.5px solid rgba(255, 255, 255, 0.08)", textAlign: "left" }}>
              <label style={{ fontSize: "13px", fontWeight: 600, color: "#cbd5e1", display: "block", marginBottom: "8px" }}>Mã giảm giá (Khuyến mãi)</label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  placeholder="Nhập mã code (ví dụ: SUMMER20)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  disabled={promoChecking}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    background: "rgba(15, 23, 42, 0.6)",
                    border: "1.5px solid rgba(255, 255, 255, 0.15)",
                    borderRadius: "var(--radius-md)",
                    color: "#ffffff",
                    fontSize: "14px",
                    outline: "none"
                  }}
                />
                <button
                  type="button"
                  onClick={handleApplyPromoCode}
                  disabled={promoChecking || !promoInput.trim()}
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "white",
                    border: "none",
                    padding: "8px 16px",
                    borderRadius: "var(--radius-md)",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "opacity 0.2s"
                  }}
                >
                  {promoChecking ? "Đang áp dụng..." : "Áp dụng"}
                </button>
              </div>
              {promoError && (
                <div style={{ color: "var(--danger)", fontSize: "12px", marginTop: "6px" }}>{promoError}</div>
              )}
              {appliedPromo && (
                <div style={{ color: "var(--success)", fontSize: "12px", marginTop: "6px", fontWeight: 600 }}>
                  ✓ Đã áp dụng mã: {appliedPromo.code} - Giảm {Number(appliedPromo.discountPercentage)}%
                </div>
              )}
            </div>

            <div className="payment-notice">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {selectedPaymentMethod === "VNPAY" 
                ? "Bạn sẽ được chuyển hướng bảo mật sang cổng thanh toán VNPAY để thực hiện giao dịch trực tuyến ngay lập tức."
                : "Sau khi xác nhận, hóa đơn sẽ được gửi đến quầy thu ngân. Vui lòng đến GMS Garage để hoàn tất thanh toán và nhận xe."}
            </div>

            <div className="payment-modal-actions">
              <button
                className="btn-payment-cancel"
                onClick={() => setPaymentModal({ open: false, repairOrderId: null, totalAmount: 0, licensePlate: "" })}
                disabled={payingInvoice}
              >
                Hủy bỏ
              </button>
              <button
                className="btn-payment-confirm"
                onClick={handleSubmitPayment}
                disabled={payingInvoice}
              >
                {payingInvoice ? (
                  <><div className="pay-spinner"/>Đang xử lý...</>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Xác nhận thanh toán
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        .repair-tracking-portal-page {
          background: #0b0d10;
          padding-bottom: 80px;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
          color: #ffffff;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #10141e 0%, #07090e 100%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding: 52px 24px;
          text-align: center;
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
          background: #ff8c3a;
        }
        .banner-content h1 {
          font-size: 30px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin: 0 0 10px 0;
        }
        .banner-content p {
          color: #8c96a3;
          font-size: 14px;
          margin: 0;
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
          background: #131722;
          padding: 8px;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }
        @media (max-width: 576px) {
          .search-form-client {
            flex-direction: column;
            background: transparent;
            border: none;
            box-shadow: none;
            padding: 0;
            gap: 12px;
          }
        }
        .search-form-client input {
          flex: 1;
          border: none;
          padding: 12px 16px;
          font-size: 15px;
          outline: none;
          background: transparent;
          color: #ffffff;
        }
        .search-form-client input::placeholder {
          color: #4b5563;
        }
        @media (max-width: 576px) {
          .search-form-client input {
            background: #131722;
            border: 1px solid rgba(255, 255, 255, 0.07);
            border-radius: 10px;
          }
        }
        .btn-search-tracking {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          padding: 12px 24px;
          font-weight: 700;
          font-size: 14px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.25);
          white-space: nowrap;
        }
        .btn-search-tracking:hover {
          box-shadow: 0 6px 18px rgba(255, 85, 0, 0.4);
          transform: translateY(-1px);
        }
        .btn-search-tracking:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }
        .tracking-workspace {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 0;
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.4);
        }
        @media (max-width: 992px) {
          .tracking-workspace {
            grid-template-columns: 1fr;
          }
        }
        .orders-sidebar {
          background: rgba(255, 255, 255, 0.02);
          border-right: 1px solid rgba(255, 255, 255, 0.06);
          padding: 24px;
        }
        .orders-sidebar h3 {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #4b5563;
          font-weight: 700;
          margin-bottom: 18px;
        }
        .sidebar-orders-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .sidebar-order-item {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 10px;
          padding: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .sidebar-order-item:hover {
          border-color: rgba(255, 140, 58, 0.3);
          background: rgba(255, 140, 58, 0.04);
        }
        .sidebar-order-item.active {
          border-color: #ff8c3a;
          background: rgba(255, 140, 58, 0.08);
          box-shadow: 0 0 0 1px rgba(255, 140, 58, 0.2);
        }
        .order-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          gap: 6px;
        }
        .order-item-id {
          font-weight: 700;
          font-size: 13px;
          color: #ffffff;
        }
        .order-item-bottom {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 11.5px;
          color: #6b7280;
        }
        .order-tracking-main-detail {
          padding: 32px;
        }
        .detail-loader {
          text-align: center;
          padding: 60px 0;
          color: #8c96a3;
        }
        .detail-loader .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255, 255, 255, 0.08);
          border-top-color: #ff8c3a;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        .detail-summary-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          padding-bottom: 22px;
          margin-bottom: 30px;
        }
        @media (max-width: 576px) {
          .detail-summary-header {
            flex-direction: column;
            gap: 16px;
          }
        }
        .detail-summary-header h2 {
          font-size: 20px;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 6px 0;
        }
        .license-plate-big {
          font-size: 15px;
          font-weight: 600;
          color: #ff8c3a;
          margin: 0;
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
          font-size: 11px;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-weight: 600;
        }
        .total-amount-large h3 {
          font-size: 26px;
          font-weight: 800;
          color: #ffffff;
          margin: 4px 0 0 0;
        }
        /* Stepper */
        .timeline-stepper {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 36px;
          position: relative;
        }
        .timeline-stepper::before {
          content: '';
          position: absolute;
          top: 15px;
          left: 40px;
          right: 40px;
          height: 2px;
          background: rgba(255, 255, 255, 0.07);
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
          background: rgba(255, 255, 255, 0.07);
          color: #4b5563;
          font-weight: 700;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          border: 2px solid transparent;
        }
        .step-label {
          font-size: 11px;
          font-weight: 600;
          color: #4b5563;
          text-align: center;
        }
        .step-item.active .step-number {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.3);
        }
        .step-item.active .step-label {
          color: #e2e8f0;
        }
        .details-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 28px;
        }
        @media (max-width: 576px) {
          .details-info-grid {
            grid-template-columns: 1fr;
          }
        }
        .info-block h4 {
          font-size: 12px;
          font-weight: 700;
          color: #ff8c3a;
          margin-bottom: 12px;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          border-left: 3px solid #ff8c3a;
          padding-left: 8px;
        }
        .info-block p {
          font-size: 14px;
          color: #8c96a3;
          margin-bottom: 8px;
          line-height: 1.7;
        }
        .info-block p strong {
          color: #e2e8f0;
        }
        .order-items-sections {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }
        .items-section h3 {
          font-size: 13px;
          font-weight: 700;
          color: #94a3b8;
          margin-bottom: 14px;
          letter-spacing: 1px;
          text-transform: uppercase;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          padding-bottom: 10px;
        }
        .items-table-client {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        .items-table-client th {
          text-align: left;
          background: rgba(255, 255, 255, 0.03);
          padding: 11px 14px;
          font-weight: 600;
          color: #6b7280;
          font-size: 13px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .items-table-client td {
          padding: 13px 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          color: #e2e8f0;
        }
        .items-table-client tbody tr:hover td {
          background: rgba(255, 255, 255, 0.02);
        }
        .no-items-msg {
          font-size: 14px;
          color: #4b5563;
          font-style: italic;
          padding: 16px 0;
        }
        .note-box-val {
          background: rgba(255, 140, 58, 0.06);
          border: 1px solid rgba(255, 140, 58, 0.2);
          color: #ffb347;
          padding: 14px 16px;
          border-radius: 10px;
          font-size: 14px;
          line-height: 1.7;
        }
        .btn-pay-now {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          border-radius: 10px;
          padding: 10px 20px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(255, 85, 0, 0.3);
          transition: all 0.2s ease;
        }
        .btn-pay-now:hover {
          box-shadow: 0 6px 20px rgba(255, 85, 0, 0.45);
          transform: translateY(-1px);
        }
        /* Badge styles */
        .badge {
          font-size: 10px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 9999px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .badge.success {
          background: rgba(34, 197, 94, 0.1);
          color: #4ade80;
          border: 1px solid rgba(34, 197, 94, 0.2);
        }
        .badge.warning {
          background: rgba(251, 191, 36, 0.1);
          color: #fbbf24;
          border: 1px solid rgba(251, 191, 36, 0.2);
        }
        .badge.info {
          background: rgba(59, 130, 246, 0.1);
          color: #60a5fa;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }
        /* Payment Modal */
        .payment-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          padding: 16px;
        }
        .payment-modal-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
          max-width: 520px;
          width: 100%;
          overflow: hidden;
          animation: slideUp 0.25s ease;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .payment-modal-header {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 22px 24px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        }
        .payment-modal-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: rgba(255, 140, 58, 0.12);
          color: #ff8c3a;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .payment-modal-header h2 {
          font-size: 17px;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 3px;
        }
        .payment-modal-header p {
          font-size: 12.5px;
          color: #6b7280;
          margin: 0;
        }
        .payment-modal-close {
          margin-left: auto;
          background: rgba(255, 255, 255, 0.06);
          border: none;
          font-size: 18px;
          color: #8c96a3;
          cursor: pointer;
          line-height: 1;
          padding: 6px 10px;
          border-radius: 8px;
          transition: all 0.2s;
        }
        .payment-modal-close:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }
        .payment-amount-display {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px 24px 18px;
          background: rgba(255, 140, 58, 0.04);
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        }
        .payment-amount-display span {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #6b7280;
          font-weight: 600;
          margin-bottom: 6px;
        }
        .payment-amount-display strong {
          font-size: 30px;
          font-weight: 800;
          color: #ff8c3a;
        }
        .payment-methods-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          padding: 20px 24px;
        }
        .payment-method-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 20px 12px;
          border: 2px solid rgba(255, 255, 255, 0.07);
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.03);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .payment-method-card:hover {
          border-color: rgba(255, 140, 58, 0.3);
          background: rgba(255, 140, 58, 0.04);
        }
        .payment-method-card.selected {
          border-color: #ff8c3a;
          background: rgba(255, 140, 58, 0.08);
          box-shadow: 0 0 0 3px rgba(255, 85, 0, 0.12);
        }
        .method-icon {
          color: #ff8c3a;
          margin-bottom: 4px;
        }
        .method-name {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
        }
        .method-desc {
          font-size: 11.5px;
          color: #6b7280;
          text-align: center;
        }
        .method-check {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .payment-notice {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin: 0 24px 16px;
          background: rgba(34, 197, 94, 0.06);
          border: 1px solid rgba(34, 197, 94, 0.15);
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 12.5px;
          color: #4ade80;
          line-height: 1.5;
        }
        .payment-notice svg {
          flex-shrink: 0;
          margin-top: 1px;
          color: #4ade80;
        }
        .payment-modal-actions {
          display: flex;
          gap: 12px;
          padding: 16px 24px 22px;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
        }
        .btn-payment-cancel {
          flex: 1;
          padding: 11px;
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.04);
          font-size: 14px;
          font-weight: 600;
          color: #94a3b8;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-payment-cancel:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #ffffff;
        }
        .btn-payment-confirm {
          flex: 2;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 20px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 14px rgba(255, 85, 0, 0.3);
        }
        .btn-payment-confirm:hover:not(:disabled) {
          box-shadow: 0 6px 20px rgba(255, 85, 0, 0.45);
          transform: translateY(-1px);
        }
        .btn-payment-confirm:disabled, .btn-payment-cancel:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }
        .pay-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default RepairTracking;

