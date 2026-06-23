import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import partService from "../../services/partService";
import DataTable from "../../components/common/DataTable";
import ConfirmModal from "../../components/common/ConfirmModal";
import Pagination from "../../components/common/Pagination";
import { useToast } from "../../components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function PartList() {
  const [parts, setParts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await partService.getAll({ keyword: keyword || undefined, page, size: pageSize });
      const data = res.data.data || [];
      setParts(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách phụ tùng.", "error");
      setParts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [page]);
  const handleSearch = (e) => { e.preventDefault(); setPage(0); loadData(); };
  const openDeleteModal = (id) => setDeleteModal({ isOpen: true, id });
  const closeDeleteModal = () => setDeleteModal({ isOpen: false, id: null });

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await partService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa phụ tùng khỏi kho thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa phụ tùng. Phụ tùng có thể đang được liên kết với phiếu sửa chữa.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const columns = [
    { header: "#", field: "id", width: "60px", render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span> },
    {
      header: "Phụ tùng",
      field: "partName",
      render: (row) => (
        <div className="row-main-info">
          <div className="row-avatar" style={{ background: "linear-gradient(135deg,#667eea,#764ba2)", borderRadius: "var(--radius-sm)" }}>
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
          </div>
          <div>
            <div className="row-primary-text">{row.partName}</div>
            <div className="row-secondary-text">Đơn vị: {row.unit}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Số lượng kho",
      field: "quantity",
      render: (row) => {
        const qty = Number(row.quantity);
        return qty < 5
          ? <span style={{ display: "inline-flex", padding: "3px 10px", background: "#fdecec", color: "var(--danger)", borderRadius: "9999px", fontWeight: 700, fontSize: "12px" }}>⚠ {qty} (Sắp hết)</span>
          : <span style={{ display: "inline-flex", padding: "3px 10px", background: "var(--success-light)", color: "var(--success)", borderRadius: "9999px", fontWeight: 700, fontSize: "12px" }}>✓ {qty}</span>;
      },
    },
    {
      header: "Giá bán lẻ",
      field: "salePrice",
      render: (row) => <span style={{ fontWeight: 600, color: "var(--success)", fontFamily: "monospace" }}>{formatCurrency(row.salePrice)}</span>,
    },
    {
      header: "Trạng thái",
      field: "status",
      render: (row) => row.status
        ? <span style={{ display: "inline-flex", padding: "3px 10px", background: "var(--success-light)", color: "var(--success)", borderRadius: "9999px", fontWeight: 700, fontSize: "12px" }}>Đang bán</span>
        : <span style={{ display: "inline-flex", padding: "3px 10px", background: "#f3f4f6", color: "var(--text-muted)", borderRadius: "9999px", fontWeight: 700, fontSize: "12px" }}>Ngừng bán</span>,
    },
  ];

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/parts/edit/${row.id}`} title="Sửa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
        Xóa
      </button>
    </>
  );

  return (
    <div className="page-card">
      <div className="page-header">
        <div className="page-header-info">
          <div className="page-header-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          </div>
          <div>
            <h2>Kho phụ tùng</h2>
            <p>Giám sát và cập nhật số lượng tồn kho cũng như đơn giá phụ tùng</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/parts/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm phụ tùng
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <form onSubmit={handleSearch} style={{ display: "flex", flex: 1, maxWidth: 460 }}>
          <div className="search-bar" style={{ flex: 1 }}>
            <div className="search-bar-icon"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
            <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo tên phụ tùng..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            <button type="submit" className="search-bar-btn">Tìm kiếm</button>
          </div>
        </form>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${parts.length} phụ tùng`}
        </div>
      </div>

      <DataTable columns={columns} data={parts} loading={loading} actions={renderActions} emptyMessage="Không tìm thấy phụ tùng nào trong kho." />

      {!loading && parts.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={parts.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa phụ tùng" message="Bạn có chắc chắn muốn xóa phụ tùng này khỏi kho không? Điều này có thể ảnh hưởng đến các phiếu sửa chữa liên quan." confirmText="Xóa phụ tùng" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default PartList;