import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function RepairOrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await repairOrderService.getAll({
        keyword: keyword || undefined,
        page,
        size: pageSize,
      });
      const data = res.data.data || [];
      setOrders(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách phiếu sửa chữa.", "error");
      setOrders([]);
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
      await repairOrderService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa phiếu sửa chữa thành công.", "success");
      loadData();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa phiếu sửa chữa. Phiếu sửa chữa có thể đang được tham chiếu trong hóa đơn.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const formatDate = (date) => {
    if (!date) return <span className="muted">N/A</span>;
    return new Date(date).toLocaleString("vi-VN");
  };

  const columns = [
    { header: "Mã phiếu", field: "id", width: "100px" },
    { header: "Biển số xe", field: "licensePlate", render: (row) => <span style={{ fontWeight: 600 }}>{row.licensePlate}</span> },
    { header: "Kỹ thuật viên", field: "staffName", render: (row) => row.staffName || <span className="muted">Chưa phân công</span> },
    { header: "Ngày tạo", field: "createdDate", render: (row) => formatDate(row.createdDate) },
    { header: "Ngày hoàn thành dự kiến", field: "expectedDate", render: (row) => formatDate(row.expectedDate) },
    {
      header: "Trạng thái",
      field: "status",
      render: (row) => {
        let badgeClass = "badge info";
        let statusLabel = row.status;
        if (row.status === "DONE") {
          badgeClass = "badge success";
          statusLabel = "HOÀN THÀNH";
        } else if (row.status === "PROCESSING") {
          badgeClass = "badge warning";
          statusLabel = "ĐANG SỬA CHỮA";
        } else if (row.status === "PENDING" || row.status === "WAITING") {
          badgeClass = "badge info";
          statusLabel = "CHỜ XỬ LÝ";
        }
        return <span className={badgeClass}>{statusLabel}</span>;
      },
    },
  ];

  const renderActions = (row) => (
    <>
      <Link className="action-btn" to={`/admin/repair-orders/detail/${row.id}`} title="Chi tiết">
        Chi tiết
      </Link>
      <Link className="action-btn edit" to={`/admin/repair-orders/edit/${row.id}`} title="Sửa">
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa">
        Xóa
      </button>
    </>
  );

  return (
    <div className="page-card">
      <div className="page-header">
        <div>
          <h2>Phiếu sửa chữa</h2>
          <p>Theo dõi tiến độ sửa chữa cơ khí và phân công kỹ thuật viên</p>
        </div>
        <Link className="btn-primary" to="/admin/repair-orders/create">
          Tạo phiếu sửa chữa
        </Link>
      </div>

      <form onSubmit={handleSearch} style={{ marginBottom: "20px", display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Tìm kiếm theo biển số xe hoặc kỹ thuật viên..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          style={{ padding: "10px 14px", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", flex: 1, outline: "none" }}
        />
        <button type="submit" className="btn-primary">
          Tìm kiếm
        </button>
      </form>

      <DataTable
        columns={columns}
        data={orders}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy phiếu sửa chữa nào."
      />

      {!loading && orders.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={orders.length} onPageChange={setPage} />
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa phiếu sửa chữa"
        message="Bạn có chắc chắn muốn xóa phiếu sửa chữa này không? Hãy đảm bảo tất cả quá trình sửa chữa đã được dừng lại."
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
      />
    </div>
  );
}

export default RepairOrderList;