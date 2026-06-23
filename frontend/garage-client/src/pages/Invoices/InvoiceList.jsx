import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import invoiceService from "../../services/invoiceService";
import DataTable from "../../components/common/DataTable";
import ConfirmModal from "../../components/common/ConfirmModal";
import Pagination from "../../components/common/Pagination";
import { useToast } from "../../components/common/Toast";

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
      const res = await invoiceService.getAll({
        keyword: keyword || undefined,
        page,
        size: pageSize,
      });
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
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    loadData();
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
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--bg-subtle)", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--border)", color: "var(--primary)" }}>
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
          </div>
          <span style={{ fontWeight: 600, color: "var(--text-main)" }}>Phiếu sửa chữa #{row.repairOrderId}</span>
        </div>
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
      render: (row) => (
        <span className="badge info" style={{ fontWeight: 600 }}>
          {row.paymentMethod}
        </span>
      ),
    },
    {
      header: "Trạng thái",
      field: "status",
      render: (row) => (
        <span className="badge success">
          {row.status}
        </span>
      ),
    },
  ];

  const renderActions = (row) => (
    <>
      <Link className="action-btn view" to={`/invoices/${row.id}`} title="Xem chi tiết hóa đơn">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        Chi tiết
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
          <Link className="btn-primary" to="/invoices/create">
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
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "0", flex: 1, maxWidth: 460 }}>
          <div className="search-bar" style={{ flex: 1 }}>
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
              onChange={(e) => setKeyword(e.target.value)}
            />
            <button type="submit" className="search-bar-btn">Tìm kiếm</button>
          </div>
        </form>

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
          {loading ? "Đang tải..." : `Tìm thấy ${invoices.length} hóa đơn`}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={invoices}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy hóa đơn nào."
      />

      {/* Pagination */}
      {!loading && invoices.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={invoices.length} onPageChange={setPage} />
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