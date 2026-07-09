import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import roleService from "../../../shared/services/roleService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function RoleList() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await roleService.getAll();
      const data = res.data.data || [];
      setRoles(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách vai trò.", "error");
      setRoles([]);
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
      await roleService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa vai trò thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa vai trò. Vui lòng kiểm tra lại tài khoản liên kết.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const columns = [
    {
      header: "Mã vai trò",
      field: "id",
      width: "120px",
      render: (row) => (
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>
          {row.id}
        </span>
      ),
    },
    {
      header: "Tên vai trò",
      field: "name",
      render: (row) => {
        const isAdmin = row.name === "ADMIN";
        const isTech = row.name === "TECHNICIAN";
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: isAdmin ? "var(--danger-light)" : isTech ? "var(--warning-light)" : "var(--bg-subtle)", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${isAdmin ? "rgba(239, 68, 68, 0.2)" : isTech ? "rgba(245, 158, 11, 0.2)" : "var(--border)"}`, color: isAdmin ? "var(--danger)" : isTech ? "var(--warning)" : "var(--text-secondary)" }}>
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <span className={`badge ${isAdmin ? "danger" : isTech ? "warning" : "success"}`} style={{ fontWeight: 600 }}>
              {row.name}
            </span>
          </div>
        );
      },
    },
    {
      header: "Mô tả",
      field: "description",
      render: (row) => row.description || <span className="muted">Không có mô tả</span>
    }
  ];

  const filteredRoles = keyword.trim()
    ? roles.filter(
        (r) =>
          (r.name && r.name.toLowerCase().includes(keyword.toLowerCase())) ||
          (r.description && r.description.toLowerCase().includes(keyword.toLowerCase()))
      )
    : roles;

  const paginatedRoles = filteredRoles.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/roles/edit/${row.id}`} title="Sửa vai trò">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa vai trò">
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
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <div>
            <h2>Phân quyền vai trò</h2>
            <p>Định nghĩa vai trò và quyền hạn cho ban quản lý và nhân viên</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/roles/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm vai trò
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
            placeholder="Tìm kiếm theo tên vai trò..."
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
          {loading ? "Đang tải..." : `Tìm thấy ${filteredRoles.length} vai trò`}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={paginatedRoles}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy vai trò nào."
      />

      {/* Pagination */}
      {!loading && filteredRoles.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredRoles.length} onPageChange={setPage} />
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa vai trò"
        message="Bạn có chắc chắn muốn xóa vai trò này không? Hãy đảm bảo không có tài khoản người dùng nào đang liên kết."
        confirmText="Xóa vai trò"
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        type="danger"
      />
    </div>
  );
}

export default RoleList;