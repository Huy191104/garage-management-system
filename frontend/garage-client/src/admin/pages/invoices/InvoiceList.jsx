import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import invoiceService from "../../../shared/services/invoiceService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function InvoiceList() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await invoiceService.getAll();
      const data = res.data.data || [];
      setInvoices(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách hóa đơn.", "error");
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearchChange = (e) => {
    setKeyword(e.target.value);
    setPage(0);
  };

  const openDeleteModal = (id) => {
    setDeleteModal({ isOpen: true, id });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, id: null });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await invoiceService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa hóa đơn thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa hóa đơn.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const handlePaymentMethodChange = async (invoiceId, newMethod) => {
    try {
      const res = await invoiceService.getById(invoiceId);
      const invoiceData = res.data.data;
      await invoiceService.update(invoiceId, {
        ...invoiceData,
        paymentMethod: newMethod
      });
      showToast("Thành công", "Đã cập nhật phương thức thanh toán.", "success");
      loadData();
    } catch (err) {
      console.error(err);
      showToast("Thất bại", "Không thể cập nhật phương thức thanh toán.", "error");
    }
  };

  const handleStatusChange = async (invoiceId, newStatus) => {
    try {
      const res = await invoiceService.getById(invoiceId);
      const invoiceData = res.data.data;
      await invoiceService.update(invoiceId, {
        ...invoiceData,
        status: newStatus
      });
      showToast("Thành công", "Đã cập nhật trạng thái thanh toán.", "success");
      loadData();
    } catch (err) {
      console.error(err);
      showToast("Thất bại", "Không thể cập nhật trạng thái thanh toán.", "error");
    }
  };

  const columns = [
    {
      header: "Mã hóa đơn",
      field: "id",
      width: "120px",
      render: (row) => (
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>
          {row.id}
        </span>
      ),
    },
    {
      header: "Phiếu sửa chữa",
      field: "repairOrderId",
      render: (row) => (
        <span style={{ fontWeight: 600, color: "var(--text-main)" }}>Phiếu sửa chữa #{row.repairOrderId}</span>
      ),
    },
    {
      header: "Tiền dịch vụ",
      field: "serviceAmount",
      render: (row) => (
        <span style={{ fontWeight: 500, color: "var(--text-secondary)" }}>
          {formatCurrency(row.serviceAmount)}
        </span>
      ),
    },
    {
      header: "Tiền phụ tùng",
      field: "partAmount",
      render: (row) => (
        <span style={{ fontWeight: 500, color: "var(--text-secondary)" }}>
          {formatCurrency(row.partAmount)}
        </span>
      ),
    },
    {
      header: "Tổng thanh toán",
      field: "totalAmount",
      render: (row) => (
        <strong style={{ color: "var(--success)", fontSize: "14px" }}>
          {formatCurrency(row.totalAmount)}
        </strong>
      ),
    },
    {
      header: "Hình thức thanh toán",
      field: "paymentMethod",
      render: (row) => {
        let badgeStyle = {
          border: "none",
          borderRadius: "9999px",
          padding: "4px 10px",
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          outline: "none",
          cursor: "pointer",
          transition: "all 0.2s",
          backgroundColor: "#e0f2fe",
          color: "#0369a1"
        };
        if (row.paymentMethod === "BANK") {
          badgeStyle.backgroundColor = "#e0e7ff";
          badgeStyle.color = "#4338ca";
        } else if (row.paymentMethod === "VNPAY") {
          badgeStyle.backgroundColor = "#ffebee";
          badgeStyle.color = "#ef4444";
        }
        return (
          <select
            value={row.paymentMethod || "CASH"}
            onChange={(e) => handlePaymentMethodChange(row.id, e.target.value)}
            style={badgeStyle}
          >
            <option value="CASH" style={{ background: "#fff", color: "#333" }}>Tiền mặt</option>
            <option value="BANK" style={{ background: "#fff", color: "#333" }}>Chuyển khoản</option>
            <option value="VNPAY" style={{ background: "#fff", color: "#333" }}>Cổng VNPAY</option>
          </select>
        );
      },
    },
    {
      header: "Trạng thái",
      field: "status",
      render: (row) => {
        let badgeStyle = {
          border: "none",
          borderRadius: "9999px",
          padding: "4px 10px",
          fontSize: "11px",
          fontWeight: 700,
          textTransform: "uppercase",
          outline: "none",
          cursor: "pointer",
          transition: "all 0.2s"
        };
        if (row.status === "PAID") {
          badgeStyle.backgroundColor = "#dcfce7";
          badgeStyle.color = "#15803d";
        } else {
          badgeStyle.backgroundColor = "#fee2e2";
          badgeStyle.color = "#b91c1c";
        }
        return (
          <select
            value={row.status || "UNPAID"}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            style={badgeStyle}
          >
            <option value="UNPAID" style={{ background: "#fff", color: "#333" }}>Chưa thanh toán</option>
            <option value="PAID" style={{ background: "#fff", color: "#333" }}>Đã thanh toán</option>
          </select>
        );
      },
    },
  ];

  const filteredInvoices = keyword.trim()
    ? invoices.filter(
      (i) =>
        String(i.id).includes(keyword) ||
        String(i.repairOrderId).includes(keyword) ||
        (i.paymentMethod && i.paymentMethod.toLowerCase().includes(keyword.toLowerCase())) ||
        (i.status && i.status.toLowerCase().includes(keyword.toLowerCase()))
    )
    : invoices;

  const paginatedInvoices = filteredInvoices.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn view" to={`/admin/invoices/${row.id}`} title="Xem chi tiết hóa đơn">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        Xem
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa hóa đơn">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
        </svg>
        Xóa
      </button>
    </>
  );

  return (
    <div className="page-card">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-info">
          <div className="page-header-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div>
            <h2>Hóa đơn</h2>
            <p>Xem và quản lý các hóa đơn và trạng thái thanh toán của khách hàng</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/invoices/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Tạo hóa đơn
          </Link>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <input
            className="search-bar-input"
            type="text"
            placeholder="Tìm kiếm hóa đơn..."
            value={keyword}
            onChange={handleSearchChange}
          />
        </div>

        <div
          style={{
            marginLeft: "auto",
            fontSize: "13px",
            color: "var(--text-muted)",
            background: "var(--bg-subtle)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-md)",
            padding: "8px 14px",
            fontWeight: 500,
            whiteSpace: "nowrap",
          }}
        >
          {loading ? "Đang tải..." : `Tìm thấy ${filteredInvoices.length} hóa đơn`}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={paginatedInvoices}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy hóa đơn nào."
      />

      {/* Pagination */}
      {!loading && filteredInvoices.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredInvoices.length} onPageChange={setPage} />
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa hóa đơn"
        message="Bạn có chắc chắn muốn xóa hóa đơn này không? Lịch sử thanh toán sẽ bị loại bỏ vĩnh viễn."
        confirmText="Xóa hóa đơn"
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        type="danger"
      />
    </div>
  );
}

export default InvoiceList;