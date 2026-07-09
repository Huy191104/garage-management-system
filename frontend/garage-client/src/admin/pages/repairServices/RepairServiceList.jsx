import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import repairServiceService from "../../../shared/services/repairServiceService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function RepairServiceList() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await repairServiceService.getAll();
      const data = res.data.data || [];
      setServices(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách dịch vụ sửa chữa.", "error");
      setServices([]);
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
      await repairServiceService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa dịch vụ sửa chữa thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa dịch vụ sửa chữa.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const serviceColors = ["linear-gradient(135deg,#ff6a1a,#ff8a40)", "linear-gradient(135deg,#667eea,#764ba2)", "linear-gradient(135deg,#4facfe,#00f2fe)", "linear-gradient(135deg,#43e97b,#38f9d7)"];

  const columns = [
    { header: "#", field: "id", width: "60px", render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span> },
    {
      header: "Dịch vụ",
      field: "serviceName",
      render: (row) => (
        <div className="row-main-info">
          <div className="row-avatar" style={{ background: serviceColors[Number(row.id) % serviceColors.length || 0], borderRadius: "var(--radius-sm)" }}>
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
          </div>
          <div>
            <div className="row-primary-text">{row.serviceName}</div>
            <div className="row-secondary-text">{row.categoryName || "Chưa phân loại"}</div>
          </div>
        </div>
      ),
    },
    {
      header: "Đơn giá",
      field: "price",
      render: (row) => <span style={{ fontWeight: 500, color: "var(--text-secondary)" }}>{formatCurrency(row.price)}</span>,
    },
    {
      header: "Mô tả",
      field: "description",
      render: (row) => row.description
        ? <span style={{ fontSize: "13px", color: "var(--text-secondary)", maxWidth: 220, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.description}</span>
        : <span className="muted" style={{ fontSize: "13px" }}>—</span>,
    },
  ];

  const filteredServices = keyword.trim()
    ? services.filter(
        (s) =>
          (s.serviceName && s.serviceName.toLowerCase().includes(keyword.toLowerCase())) ||
          (s.categoryName && s.categoryName.toLowerCase().includes(keyword.toLowerCase())) ||
          (s.description && s.description.toLowerCase().includes(keyword.toLowerCase()))
      )
    : services;

  const paginatedServices = filteredServices.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/repair-services/edit/${row.id}`} title="Sửa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
          </div>
          <div>
            <h2>Dịch vụ sửa chữa</h2>
            <p>Cấu hình danh mục dịch vụ sửa chữa và đơn giá của garage</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/repair-services/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm dịch vụ
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo tên dịch vụ..." value={keyword} onChange={handleSearchChange} />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${filteredServices.length} dịch vụ`}
        </div>
      </div>

      <DataTable columns={columns} data={paginatedServices} loading={loading} actions={renderActions} emptyMessage="Chưa cấu hình dịch vụ sửa chữa nào." />

      {!loading && filteredServices.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredServices.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa dịch vụ" message="Bạn có chắc chắn muốn xóa dịch vụ sửa chữa này không? Các phiếu sửa chữa đang hoạt động có thể bị ảnh hưởng." confirmText="Xóa dịch vụ" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default RepairServiceList;