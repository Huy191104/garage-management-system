import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import vehicleService from "../../../shared/services/vehicleService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function RepairOrderList() {
  const [orders, setOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [orderRes, vehicleRes] = await Promise.all([
        repairOrderService.getAll(),
        vehicleService.getAll({ size: 1000 })
      ]);
      const data = orderRes.data.data || [];
      setOrders(data);
      setVehicles(vehicleRes.data.data || []);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách phiếu sửa chữa.", "error");
      setOrders([]);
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

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await repairOrderService.getById(orderId);
      const orderData = res.data.data;
      await repairOrderService.update(orderId, {
        ...orderData,
        status: newStatus
      });
      showToast("Thành công", "Đã cập nhật trạng thái phiếu sửa chữa.", "success");
      loadData();
    } catch (err) {
      console.error(err);
      showToast("Thất bại", "Không thể cập nhật trạng thái phiếu sửa chữa.", "error");
    }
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
    {
      header: "Xe sửa chữa",
      field: "licensePlate",
      render: (row) => {
        const vehicle = vehicles.find((v) => v.id === row.vehicleId || v.licensePlate === row.licensePlate);
        const vehicleInfo = vehicle ? `${vehicle.brandName} ${vehicle.model}` : "Chưa xác định";
        return (
          <div>
            <div style={{ fontWeight: 600, color: "var(--text-main)" }}>{vehicleInfo}</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)", fontFamily: "monospace" }}>{row.licensePlate}</div>
          </div>
        );
      },
    },
    {
      header: "Khách hàng",
      field: "customerName",
      render: (row) => {
        const vehicle = vehicles.find((v) => v.id === row.vehicleId || v.licensePlate === row.licensePlate);
        return (
          <div>
            <div style={{ fontWeight: 500, color: "var(--text-main)" }}>{vehicle ? vehicle.customerName : "—"}</div>
            <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{vehicle ? vehicle.phone : "—"}</div>
          </div>
        );
      },
    },
    { header: "Kỹ thuật viên", field: "staffName", render: (row) => row.staffName || <span className="muted">Chưa phân công</span> },
    { header: "Ngày tạo", field: "createdDate", render: (row) => formatDate(row.createdDate) },
    { header: "Ngày hoàn thành dự kiến", field: "expectedDate", render: (row) => formatDate(row.expectedDate) },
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
        if (row.status === "COMPLETED" || row.status === "DONE") {
          badgeStyle.backgroundColor = "#dcfce7";
          badgeStyle.color = "#15803d";
        } else if (row.status === "PROCESSING") {
          badgeStyle.backgroundColor = "#fef3c7";
          badgeStyle.color = "#b45309";
        } else {
          badgeStyle.backgroundColor = "#e0f2fe";
          badgeStyle.color = "#0369a1";
        }
        
        return (
          <select
            value={row.status || "PENDING"}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            style={badgeStyle}
          >
            <option value="PENDING" style={{ background: "#fff", color: "#333" }}>Chờ xử lý</option>
            <option value="PROCESSING" style={{ background: "#fff", color: "#333" }}>Đang sửa chữa</option>
            <option value="COMPLETED" style={{ background: "#fff", color: "#333" }}>Hoàn thành</option>
          </select>
        );
      },
    },
  ];

  const filteredOrders = keyword.trim()
    ? orders.filter(
      (o) =>
        (o.licensePlate && o.licensePlate.toLowerCase().includes(keyword.toLowerCase())) ||
        (o.staffName && o.staffName.toLowerCase().includes(keyword.toLowerCase())) ||
        (o.status && o.status.toLowerCase().includes(keyword.toLowerCase()))
    )
    : orders;

  const paginatedOrders = filteredOrders.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn view" to={`/admin/repair-orders/detail/${row.id}`} title="Chi tiết" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
        Xem
      </Link>
      <Link className="action-btn edit" to={`/admin/repair-orders/edit/${row.id}`} title="Sửa" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa" style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>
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

      <div style={{ marginBottom: "20px", display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Tìm kiếm theo biển số xe hoặc kỹ thuật viên..."
          value={keyword}
          onChange={handleSearchChange}
          style={{ padding: "10px 14px", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", flex: 1, outline: "none" }}
        />
      </div>

      <DataTable
        columns={columns}
        data={paginatedOrders}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không tìm thấy phiếu sửa chữa nào."
      />

      {!loading && filteredOrders.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredOrders.length} onPageChange={setPage} />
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