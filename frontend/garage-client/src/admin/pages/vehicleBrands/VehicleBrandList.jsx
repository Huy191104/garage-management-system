import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function VehicleBrandList() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadBrands = async () => {
    setLoading(true);
    try {
      const res = await vehicleBrandService.getAll();
      setBrands(res.data.data || []);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách hãng xe.", "error");
      setBrands([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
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
      await vehicleBrandService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa hãng xe thành công.", "success");
      loadBrands();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa hãng xe. Hãng xe có thể đang liên kết với các xe đã đăng ký.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const columns = [
    {
      header: "#",
      field: "id",
      width: "60px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span>,
    },
    {
      header: "Hình ảnh",
      field: "imageUrl",
      width: "80px",
      render: (row) => row.imageUrl ? (
        <img 
          src={row.imageUrl} 
          alt={row.name} 
          style={{ width: "40px", height: "40px", objectFit: "contain", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }} 
        />
      ) : (
        <div style={{ width: "40px", height: "40px", borderRadius: "var(--radius-sm)", background: "var(--bg-subtle)", border: "1px dashed var(--border)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "10px", fontWeight: 600 }}>No Logo</div>
      ),
    },
    {
      header: "Hãng xe",
      field: "name",
      render: (row) => (
        <span className="row-primary-text">{row.name}</span>
      ),
    },
    {
      header: "Mô tả",
      field: "description",
      render: (row) => row.description
        ? <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>{row.description}</span>
        : <span className="muted" style={{ fontSize: "13px" }}>Không có mô tả</span>,
    },
  ];

  const filteredBrands = keyword.trim()
    ? brands.filter(
        (b) =>
          (b.name && b.name.toLowerCase().includes(keyword.toLowerCase())) ||
          (b.description && b.description.toLowerCase().includes(keyword.toLowerCase()))
      )
    : brands;

  const paginatedBrands = filteredBrands.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/vehicle-brands/edit/${row.id}`} title="Sửa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M5.5 12h13"/><path d="M12 5.5v13"/></svg>
          </div>
          <div>
            <h2>Hãng xe</h2>
            <p>Cấu hình danh mục các hãng xe được hỗ trợ sửa chữa</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/vehicle-brands/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm hãng xe
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo tên hãng xe..." value={keyword} onChange={handleSearchChange} />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${filteredBrands.length} hãng xe`}
        </div>
      </div>

      <DataTable columns={columns} data={paginatedBrands} loading={loading} actions={renderActions} emptyMessage="Chưa cấu hình hãng xe nào. Hãy thêm hãng xe đầu tiên của bạn." />

      {!loading && filteredBrands.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredBrands.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa hãng xe" message="Bạn có chắc chắn muốn xóa hãng xe này không? Các xe liên kết với hãng này có thể bị ảnh hưởng." confirmText="Xóa hãng xe" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default VehicleBrandList;