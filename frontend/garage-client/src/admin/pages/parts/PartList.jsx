import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import partService from "../../../shared/services/partService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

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
      const res = await partService.getAll();
      const data = res.data.data || [];
      setParts(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách phụ tùng.", "error");
      setParts([]);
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

  const handleStatusChange = async (partId, newStatusVal) => {
    try {
      const res = await partService.getById(partId);
      const partData = res.data.data;
      await partService.update(partId, {
        ...partData,
        status: newStatusVal === "true",
        vehicleBrandId: partData.vehicleBrandId || null
      });
      showToast("Thành công", "Đã cập nhật trạng thái bán phụ tùng.", "success");
      loadData();
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể cập nhật trạng thái phụ tùng.", "error");
    }
  };

  const columns = [
    { header: "#", field: "id", width: "60px", render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span> },
    {
      header: "Hình ảnh",
      field: "image",
      width: "80px",
      render: (row) => row.image ? (
        <img
          src={row.image.startsWith("http") || row.image.startsWith("data:") || row.image.startsWith("/") ? row.image : "/" + row.image}
          alt={row.partName}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Ccircle cx='8.5' cy='8.5' r='1.5'%3E%3C/circle%3E%3Cpolyline points='21 15 16 10 5 21'%3E%3C/polyline%3E%3C/svg%3E";
          }}
          style={{ width: "40px", height: "40px", objectFit: "cover", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}
        />
      ) : (
        <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Không có ảnh</span>
      )
    },
    {
      header: "Hãng xe thích hợp",
      field: "vehicleBrandName",
      width: "140px",
      render: (row) => row.vehicleBrandName ? (
        <span style={{ fontSize: "12px", padding: "3px 10px", background: "var(--primary-light)", color: "var(--primary-hover)", borderRadius: "9999px", fontWeight: 700 }}>
          {row.vehicleBrandName}
        </span>
      ) : (
        <span className="muted" style={{ fontSize: "12px" }}>Dùng chung</span>
      ),
    },
    {
      header: "Phụ tùng",
      field: "partName",
      render: (row) => (
        <div>
          <div className="row-primary-text">{row.partName}</div>
          <div className="row-secondary-text">Đơn vị: {row.unit}</div>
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
      header: "Giá nhập",
      field: "importPrice",
      render: (row) => <span style={{ fontWeight: 500, color: "var(--text-secondary)" }}>{formatCurrency(row.importPrice)}</span>,
    },
    {
      header: "Giá bán lẻ",
      field: "salePrice",
      render: (row) => <span style={{ fontWeight: 500, color: "var(--text-secondary)" }}>{formatCurrency(row.salePrice)}</span>,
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
        if (row.status) {
          badgeStyle.backgroundColor = "var(--success-light)";
          badgeStyle.color = "var(--success)";
        } else {
          badgeStyle.backgroundColor = "#f3f4f6";
          badgeStyle.color = "var(--text-muted)";
        }
        return (
          <select
            value={String(row.status)}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            style={badgeStyle}
          >
            <option value="true" style={{ background: "#fff", color: "#333" }}>Đang bán</option>
            <option value="false" style={{ background: "#fff", color: "#333" }}>Ngừng bán</option>
          </select>
        );
      },
    },
  ];

  const filteredParts = keyword.trim()
    ? parts.filter(
        (p) =>
          (p.partName && p.partName.toLowerCase().includes(keyword.toLowerCase())) ||
          (p.description && p.description.toLowerCase().includes(keyword.toLowerCase()))
      )
    : parts;

  const paginatedParts = filteredParts.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/parts/edit/${row.id}`} title="Sửa">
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
          <Link className="btn-primary" to="/admin/parts/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm phụ tùng
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo tên phụ tùng..." value={keyword} onChange={handleSearchChange} />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${filteredParts.length} phụ tùng`}
        </div>
      </div>

      <DataTable columns={columns} data={paginatedParts} loading={loading} actions={renderActions} emptyMessage="Không tìm thấy phụ tùng nào trong kho." />

      {!loading && filteredParts.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredParts.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa phụ tùng" message="Bạn có chắc chắn muốn xóa phụ tùng này khỏi kho không? Điều này có thể ảnh hưởng đến các phiếu sửa chữa liên quan." confirmText="Xóa phụ tùng" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default PartList;