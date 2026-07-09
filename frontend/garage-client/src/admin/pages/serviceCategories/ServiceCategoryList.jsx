import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import serviceCategoryService from "../../../shared/services/serviceCategoryService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function ServiceCategoryList() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await serviceCategoryService.getAll();
      const data = res.data.data || [];
      setCategories(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách danh mục dịch vụ.", "error");
      setCategories([]);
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
      await serviceCategoryService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa danh mục dịch vụ thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa danh mục. Danh mục có thể đang được liên kết với các dịch vụ.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const catColors = ["linear-gradient(135deg,#ff6a1a,#ff8a40)", "linear-gradient(135deg,#4facfe,#00f2fe)", "linear-gradient(135deg,#43e97b,#38f9d7)", "linear-gradient(135deg,#f093fb,#f5576c)"];

  const columns = [
    { header: "#", field: "id", width: "60px", render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span> },
    {
      header: "Danh mục",
      field: "name",
      render: (row) => (
        <div className="row-main-info">
          <div className="row-avatar" style={{ background: catColors[Number(row.id) % catColors.length || 0], borderRadius: "var(--radius-sm)" }}>
            {(row.name || "?").charAt(0).toUpperCase()}
          </div>
          <span className="row-primary-text">{row.name}</span>
        </div>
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

  const filteredCategories = keyword.trim()
    ? categories.filter(
        (c) =>
          (c.name && c.name.toLowerCase().includes(keyword.toLowerCase())) ||
          (c.description && c.description.toLowerCase().includes(keyword.toLowerCase()))
      )
    : categories;

  const paginatedCategories = filteredCategories.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/service-categories/edit/${row.id}`} title="Sửa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          </div>
          <div>
            <h2>Danh mục dịch vụ</h2>
            <p>Phân loại các dịch vụ sửa chữa theo nhóm công việc chuyên môn</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/service-categories/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm danh mục
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo tên danh mục..." value={keyword} onChange={handleSearchChange} />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${filteredCategories.length} danh mục`}
        </div>
      </div>

      <DataTable columns={columns} data={paginatedCategories} loading={loading} actions={renderActions} emptyMessage="Không tìm thấy danh mục dịch vụ nào." />

      {!loading && filteredCategories.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredCategories.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa danh mục" message="Bạn có chắc chắn muốn xóa danh mục này không? Các dịch vụ thuộc danh mục này có thể bị ảnh hưởng." confirmText="Xóa danh mục" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default ServiceCategoryList;