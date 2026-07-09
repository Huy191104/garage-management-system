import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import userService from "../../../shared/services/userService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function UserList() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await userService.getAll();
      const data = res.data.data || [];
      setUsers(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách tài khoản người dùng.", "error");
      setUsers([]);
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
      await userService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa tài khoản người dùng thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa tài khoản. Vui lòng kiểm tra lại liên kết phụ thuộc.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  // Get initials from name
  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
  };

  const avatarColors = [
    "linear-gradient(135deg,#667eea,#764ba2)",
    "linear-gradient(135deg,#f093fb,#f5576c)",
    "linear-gradient(135deg,#4facfe,#00f2fe)",
    "linear-gradient(135deg,#43e97b,#38f9d7)",
    "linear-gradient(135deg,#fa709a,#fee140)",
    "linear-gradient(135deg,#a18cd1,#fbc2eb)",
  ];

  const getAvatarColor = (id) => avatarColors[Number(id) % avatarColors.length || 0];

  const columns = [
    {
      header: "Mã người dùng",
      field: "id",
      width: "120px",
      render: (row) => (
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>
          {row.id}
        </span>
      ),
    },
    {
      header: "Tài khoản người dùng",
      field: "fullName",
      render: (row) => (
        <div className="row-main-info">
          <div
            className="row-avatar"
            style={{ background: getAvatarColor(row.id) }}
          >
            {getInitials(row.fullName)}
          </div>
          <div>
            <div className="row-primary-text">{row.fullName}</div>
            <div className="row-secondary-text">{row.email || "Không có email"}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Tên đăng nhập",
      field: "username",
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontSize: "13px", color: "var(--text-secondary)", fontWeight: 600 }}>
          {row.username}
        </span>
      ),
    },
    {
      header: "Vai trò hệ thống",
      field: "role",
      render: (row) => {
        const isAdmin = row.role === "ADMIN";
        const isTech = row.role === "TECHNICIAN";
        return (
          <span className={`badge ${isAdmin ? "danger" : isTech ? "warning" : "info"}`} style={{ fontWeight: 600 }}>
            {row.role}
          </span>
        );
      },
    },
  ];

  const filteredUsers = keyword.trim()
    ? users.filter(
        (u) =>
          (u.fullName && u.fullName.toLowerCase().includes(keyword.toLowerCase())) ||
          (u.username && u.username.toLowerCase().includes(keyword.toLowerCase())) ||
          (u.email && u.email.toLowerCase().includes(keyword.toLowerCase())) ||
          (u.role && u.role.toLowerCase().includes(keyword.toLowerCase()))
      )
    : users;

  const paginatedUsers = filteredUsers.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/users/edit/${row.id}`} title="Sửa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa">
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
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <h2>Tài khoản người dùng</h2>
            <p>Quản lý quyền truy cập hệ thống và gán vai trò người dùng</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/users/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm tài khoản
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
            placeholder="Tìm kiếm theo tên, tên đăng nhập, email..."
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
          {loading ? "Đang tải..." : `Tìm thấy ${filteredUsers.length} tài khoản`}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={paginatedUsers}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy tài khoản người dùng nào."
      />

      {/* Pagination */}
      {!loading && filteredUsers.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredUsers.length} onPageChange={setPage} />
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa tài khoản người dùng"
        message="Bạn có chắc chắn muốn xóa tài khoản này không? Quyền truy cập hệ thống sẽ bị thu hồi vĩnh viễn."
        confirmText="Xóa tài khoản"
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        type="danger"
      />
    </div>
  );
}

export default UserList;