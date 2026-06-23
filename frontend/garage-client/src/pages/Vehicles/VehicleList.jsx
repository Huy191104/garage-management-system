import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import vehicleService from "../../services/vehicleService";
import DataTable from "../../components/common/DataTable";
import ConfirmModal from "../../components/common/ConfirmModal";
import Pagination from "../../components/common/Pagination";
import { useToast } from "../../components/common/Toast";

function VehicleList() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadVehicles = async () => {
    setLoading(true);
    try {
      const res = await vehicleService.getAll({ keyword: keyword || undefined, page, size: pageSize });
      const data = res.data.data || [];
      setVehicles(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách xe.", "error");
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadVehicles(); }, [page]);
  const handleSearch = (e) => { e.preventDefault(); setPage(0); loadVehicles(); };
  const openDeleteModal = (id) => setDeleteModal({ isOpen: true, id });
  const closeDeleteModal = () => setDeleteModal({ isOpen: false, id: null });

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await vehicleService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa thông tin xe thành công.", "success");
      loadVehicles();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa xe. Xe có thể đang được liên kết với phiếu sửa chữa hoạt động.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const plateColors = ["linear-gradient(135deg,#1a1a2e,#16213e)", "linear-gradient(135deg,#0f3460,#533483)", "linear-gradient(135deg,#2d3436,#636e72)"];

  const columns = [
    {
      header: "#",
      field: "id",
      width: "60px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span>,
    },
    {
      header: "Biển số xe",
      field: "licensePlate",
      render: (row) => (
        <div className="row-main-info">
          <div className="row-avatar" style={{ background: plateColors[Number(row.id) % plateColors.length || 0], borderRadius: "var(--radius-sm)", fontSize: "9px", letterSpacing: "0.5px" }}>
            🚗
          </div>
          <div>
            <div className="row-primary-text" style={{ fontFamily: "monospace", letterSpacing: "1px" }}>{row.licensePlate}</div>
            <div className="row-secondary-text">{row.brandName} {row.model}</div>
          </div>
        </div>
      ),
    },
    { header: "Năm sản xuất", field: "year", width: "120px", render: (row) => <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>{row.year}</span> },
    {
      header: "Chủ xe",
      field: "customerName",
      render: (row) => row.customerName
        ? <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>{row.customerName}</span>
        : <span className="muted" style={{ fontSize: "13px" }}>—</span>,
    },
    {
      header: "Hãng xe",
      field: "brandName",
      render: (row) => (
        <span style={{ fontSize: "12px", padding: "3px 10px", background: "var(--primary-light)", color: "var(--primary-hover)", borderRadius: "9999px", fontWeight: 700 }}>
          {row.brandName}
        </span>
      ),
    },
  ];

  const renderActions = (row) => (
    <>
      <Link className="action-btn view" to={`/vehicles/${row.id}`} title="Xem chi tiết">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        Xem
      </Link>
      <Link className="action-btn edit" to={`/vehicles/edit/${row.id}`} title="Sửa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
          </div>
          <div>
            <h2>Danh sách xe</h2>
            <p>Theo dõi thông tin xe đã đăng ký và chủ sở hữu</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/vehicles/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm xe mới
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <form onSubmit={handleSearch} style={{ display: "flex", flex: 1, maxWidth: 460 }}>
          <div className="search-bar" style={{ flex: 1 }}>
            <div className="search-bar-icon"><svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div>
            <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo biển số xe, mẫu xe..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            <button type="submit" className="search-bar-btn">Tìm kiếm</button>
          </div>
        </form>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${vehicles.length} xe`}
        </div>
      </div>

      <DataTable columns={columns} data={vehicles} loading={loading} actions={renderActions} emptyMessage="Chưa có xe nào được đăng ký." />

      {!loading && vehicles.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={vehicles.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa xe" message="Bạn có chắc chắn muốn xóa thông tin xe này không? Hành động này không thể hoàn tác." confirmText="Xóa xe" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default VehicleList;