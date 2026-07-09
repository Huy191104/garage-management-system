import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import customerService from "../../../shared/services/customerService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function CustomerList() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await customerService.getAll();
      const data = res.data.data || [];
      setCustomers(data);
    } catch (error) {
      showToast("Thất bại", "Không thể tải danh sách khách hàng. Vui lòng thử lại.", "error");
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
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
      await customerService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa khách hàng thành công.", "success");
      loadCustomers();
    } catch (error) {
      showToast("Thất bại", "Không thể xóa khách hàng. Dữ liệu có thể đang được liên kết.", "error");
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
      header: "#",
      field: "id",
      width: "60px",
      render: (row) => (
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>
          {row.id}
        </span>
      ),
    },
    {
      header: "Khách hàng",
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
      header: "Số điện thoại",
      field: "phone",
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontSize: "13px", color: "var(--text-secondary)" }}>
          {row.phone}
        </span>
      ),
    },
    {
      header: "Tài khoản",
      field: "hasAccount",
      render: (row) =>
        row.hasAccount ? (
          <span className="badge success" style={{ fontSize: "12px", background: "rgba(16, 185, 129, 0.15)", color: "#10b981", padding: "4px 8px", borderRadius: "4px", border: "1px solid rgba(16, 185, 129, 0.3)", display: "inline-flex", alignItems: "center", gap: "6px" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#10b981" }} />
            {row.username}
          </span>
        ) : (
          <span style={{ fontSize: "12px", color: "var(--text-muted)", padding: "4px 8px", borderRadius: "4px", background: "var(--bg-subtle)", border: "1px dashed var(--border)", display: "inline-flex", alignItems: "center" }}>
            Không có
          </span>
        ),
    },
    {
      header: "Địa chỉ",
      field: "address",
      render: (row) =>
        row.address ? (
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", maxWidth: 200, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {row.address}
          </span>
        ) : (
          <span className="muted" style={{ fontSize: "13px" }}>—</span>
        ),
    },
  ];

  const filteredCustomers = keyword.trim()
    ? customers.filter(
        (c) =>
          (c.fullName && c.fullName.toLowerCase().includes(keyword.toLowerCase())) ||
          (c.phone && c.phone.includes(keyword)) ||
          (c.email && c.email.toLowerCase().includes(keyword.toLowerCase())) ||
          (c.username && c.username.toLowerCase().includes(keyword.toLowerCase()))
      )
    : customers;

  const paginatedCustomers = filteredCustomers.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn view" to={`/admin/customers/${row.id}`} title="Xem chi tiết">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
        Xem
      </Link>
      <Link className="action-btn edit" to={`/admin/customers/edit/${row.id}`} title="Sửa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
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
            <h2>Khách hàng</h2>
            <p>Quản lý và tra cứu thông tin khách hàng</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/customers/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Thêm khách hàng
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
            placeholder="Tìm kiếm theo tên, SĐT, email..."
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
          {loading ? "Đang tải..." : `Tìm thấy ${filteredCustomers.length} khách hàng`}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={paginatedCustomers}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy khách hàng nào. Hãy thử điều chỉnh từ khóa tìm kiếm."
      />

      {/* Pagination */}
      {!loading && filteredCustomers.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredCustomers.length} onPageChange={setPage} />
      )}

      {/* Confirm Delete Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa khách hàng"
        message="Bạn có chắc chắn muốn xóa vĩnh viễn khách hàng này không? Hành động này không thể hoàn tác và có thể ảnh hưởng đến các dữ liệu liên quan."
        confirmText="Xóa khách hàng"
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        type="danger"
      />
    </div>
  );
}

export default CustomerList;