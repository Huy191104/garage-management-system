import { useState, useEffect } from "react";
import invoiceService from "../../../shared/services/invoiceService";
import repairOrderService from "../../../shared/services/repairOrderService";
import { useToast } from "../../../shared/components/common/Toast";

function Invoice() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const { showToast } = useToast();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const loadInvoiceDetail = async (invoiceId) => {
    setLoadingDetail(true);
    try {
      const res = await invoiceService.getById(invoiceId);
      const invoiceData = res.data.data;

      if (invoiceData.repairOrderId) {
        const roRes = await repairOrderService.getById(invoiceData.repairOrderId).catch(() => null);
        if (roRes) {
          invoiceData.repairOrderDetails = roRes.data.data;
        }
      }

      setSelectedInvoice(invoiceData);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải chi tiết hóa đơn.", "error");
    } finally {
      setLoadingDetail(false);
    }
  };

  const loadInvoices = async () => {
    setLoading(true);
    try {
      const res = await invoiceService.getAll().catch(() => ({ data: { data: [] } }));
      const allInvoices = res.data.data || [];
      
      const filtered = allInvoices.filter(i => 
        i.customerId === user?.customerId
      );

      setInvoices(filtered);
      if (filtered.length > 0) {
        loadInvoiceDetail(filtered[0].id);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải danh sách hóa đơn.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadInvoices();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="invoice-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Hóa Đơn Dịch Vụ</h1>
          <p>Tra cứu lịch sử thanh toán và chi tiết biên lai sửa chữa xe của bạn</p>
        </div>
      </div>

      <div className="portal-container">
        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải danh sách hóa đơn...</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="empty-results">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <h3>Tài khoản chưa có hóa đơn nào</h3>
            <p>Sau khi xe hoàn tất sửa chữa và lập hóa đơn, biên lai sẽ hiển thị tại đây.</p>
          </div>
        ) : (
          <div className="invoice-workspace">
            {/* Sidebar list */}
            <aside className="invoice-sidebar">
              <h3>Biên lai của bạn</h3>
              <div className="sidebar-invoice-list">
                {invoices.map(i => (
                  <div
                    key={i.id}
                    className={`sidebar-invoice-item ${selectedInvoice?.id === i.id ? "active" : ""}`}
                    onClick={() => loadInvoiceDetail(i.id)}
                  >
                    <div className="invoice-item-top">
                      <span className="invoice-item-code">Hóa đơn #{i.id}</span>
                      <span className="invoice-item-amount">{Number(i.totalAmount).toLocaleString("vi-VN")}đ</span>
                    </div>
                    <div className="invoice-item-bottom">
                      <span>Xe: <strong>{i.licensePlate || "N/A"}</strong></span>
                      <span>{new Date(i.createdDate || i.invoiceDate).toLocaleDateString("vi-VN")}</span>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            {/* Detailed view */}
            <main className="invoice-detail-main">
              {loadingDetail ? (
                <div className="detail-loader">
                  <div className="spinner"></div>
                  <p>Đang lập biên lai...</p>
                </div>
              ) : selectedInvoice ? (
                <div className="receipt-paper">
                  {/* Receipt Header */}
                  <div className="receipt-header">
                    <div className="receipt-logo">
                      <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2.5" fill="none">
                        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                      </svg>
                      <span>GMS GARAGE</span>
                    </div>
                    <div className="receipt-title">
                      <h2>HÓA ĐƠN THANH TOÁN</h2>
                      <p>Số: HD-{selectedInvoice.id}</p>
                      <p>Ngày: {new Date(selectedInvoice.createdDate || selectedInvoice.invoiceDate).toLocaleString("vi-VN")}</p>
                    </div>
                  </div>

                  {/* Billing Details */}
                  <div className="receipt-billing">
                    <div className="billing-col">
                      <h4>Đơn vị cung cấp</h4>
                      <p><strong>GMS Garage Center</strong></p>
                      <p>Địa chỉ: 123 Đường số 4, TP. Thủ Đức, HCM</p>
                      <p>Hotline: 1900 1234</p>
                    </div>
                    <div className="billing-col">
                      <h4>Khách hàng thanh toán</h4>
                      <p><strong>{selectedInvoice.customerName}</strong></p>
                      <p>Phương tiện: {selectedInvoice.licensePlate}</p>
                      <p>Mã phiếu sửa chữa: #{selectedInvoice.repairOrderId}</p>
                    </div>
                  </div>

                  {/* Services and Parts breakdown */}
                  <div className="receipt-items">
                    <h3>Chi tiết dịch vụ & Phụ tùng</h3>
                    <table className="receipt-table">
                      <thead>
                        <tr>
                          <th>Nội dung</th>
                          <th>Số lượng</th>
                          <th>Đơn giá</th>
                          <th className="text-right">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedInvoice.repairOrderDetails?.services?.map((s, idx) => (
                          <tr key={`s-${idx}`}>
                            <td>[Dịch vụ] {s.serviceName}</td>
                            <td>1</td>
                            <td>{Number(s.price).toLocaleString("vi-VN")}đ</td>
                            <td className="text-right">{Number(s.price).toLocaleString("vi-VN")}đ</td>
                          </tr>
                        ))}
                        {selectedInvoice.repairOrderDetails?.parts?.map((p, idx) => (
                          <tr key={`p-${idx}`}>
                            <td>[Phụ tùng] {p.partName}</td>
                            <td>{p.quantity} {p.unit}</td>
                            <td>{Number(p.price).toLocaleString("vi-VN")}đ</td>
                            <td className="text-right">{Number(p.price * p.quantity).toLocaleString("vi-VN")}đ</td>
                          </tr>
                        ))}
                        {(!selectedInvoice.repairOrderDetails?.services && !selectedInvoice.repairOrderDetails?.parts) && (
                          <tr>
                            <td colSpan="4" className="text-center text-muted">Chi phí dịch vụ trọn gói phiếu sửa chữa #{selectedInvoice.repairOrderId}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Totals */}
                  <div className="receipt-footer">
                    <div className="receipt-summary-totals">
                      <div className="summary-row">
                        <span>Giá trị dịch vụ trước thuế:</span>
                        <span>{Number(selectedInvoice.totalAmount).toLocaleString("vi-VN")}đ</span>
                      </div>
                      <div className="summary-row">
                        <span>Thuế VAT (0%):</span>
                        <span>0đ</span>
                      </div>
                      <div className="summary-row grand-total">
                        <span>TỔNG TIỀN THANH TOÁN:</span>
                        <span>{Number(selectedInvoice.totalAmount).toLocaleString("vi-VN")}đ</span>
                      </div>
                    </div>
                  </div>

                  <div className="receipt-signature">
                    <div className="sign-col">
                      <p>Khách hàng ký nhận</p>
                      <span className="sign-placeholder">(Ký và ghi rõ họ tên)</span>
                    </div>
                    <div className="sign-col">
                      <p>Thủ quỹ / Người lập phiếu</p>
                      <span className="sign-placeholder">(Ký và đóng dấu)</span>
                    </div>
                  </div>
                </div>
              ) : null}
            </main>
          </div>
        )}
      </div>

      <style>{`
        .invoice-portal-page {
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
        .invoice-workspace {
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
          .invoice-workspace {
            grid-template-columns: 1fr;
          }
        }
        .invoice-sidebar {
          background: var(--bg-subtle);
          border-right: 1px solid var(--border);
          padding: 24px;
        }
        .invoice-sidebar h3 {
          font-size: 15px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
          margin-bottom: 20px;
        }
        .sidebar-invoice-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .sidebar-invoice-item {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 14px;
          cursor: pointer;
          transition: var(--transition);
        }
        .sidebar-invoice-item:hover {
          border-color: var(--primary);
        }
        .sidebar-invoice-item.active {
          border-color: var(--primary);
          background: var(--primary-mid);
        }
        .invoice-item-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .invoice-item-code {
          font-weight: 700;
          font-size: 14px;
          color: var(--text-main);
        }
        .invoice-item-amount {
          font-weight: 700;
          font-size: 14px;
          color: var(--primary);
        }
        .invoice-item-bottom {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: var(--text-secondary);
        }

        .invoice-detail-main {
          padding: 40px;
          background: #fff;
        }
        .receipt-paper {
          display: flex;
          flex-direction: column;
          gap: 30px;
        }
        .receipt-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 2px solid var(--text-main);
          padding-bottom: 20px;
        }
        @media (max-width: 576px) {
          .receipt-header {
            flex-direction: column;
            gap: 16px;
          }
        }
        .receipt-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          color: var(--primary);
          font-weight: 800;
          font-size: 22px;
        }
        .receipt-title {
          text-align: right;
        }
        @media (max-width: 576px) {
          .receipt-title {
            text-align: left;
          }
        }
        .receipt-title h2 {
          font-size: 20px;
          font-weight: 800;
          color: var(--text-main);
          margin-bottom: 6px;
        }
        .receipt-title p {
          font-size: 12px;
          color: var(--text-muted);
        }
        .receipt-billing {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 30px;
        }
        @media (max-width: 576px) {
          .receipt-billing {
            grid-template-columns: 1fr;
          }
        }
        .billing-col h4 {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border);
          padding-bottom: 6px;
          margin-bottom: 10px;
        }
        .billing-col p {
          font-size: 13px;
          line-height: 1.5;
          color: var(--text-secondary);
        }
        
        .receipt-items h3 {
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-main);
          margin-bottom: 14px;
        }
        .receipt-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .receipt-table th {
          background: var(--bg-subtle);
          padding: 10px;
          font-weight: 600;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
          text-align: left;
        }
        .receipt-table td {
          padding: 10px;
          border-bottom: 1px solid var(--border);
        }
        .text-right {
          text-align: right !important;
        }
        .text-center {
          text-align: center !important;
        }

        .receipt-footer {
          display: flex;
          justify-content: flex-end;
        }
        .receipt-summary-totals {
          width: 350px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
          color: var(--text-secondary);
        }
        .grand-total {
          border-top: 2px solid var(--text-main);
          padding-top: 10px;
          font-weight: 800;
          font-size: 16px;
          color: var(--text-main);
        }

        .receipt-signature {
          display: flex;
          justify-content: space-between;
          margin-top: 40px;
          text-align: center;
        }
        .sign-col p {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 60px;
        }
        .sign-placeholder {
          font-size: 11px;
          color: var(--text-muted);
          font-style: italic;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Invoice;
