import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import appointmentService from "../../../shared/services/appointmentService";
import vehicleService from "../../../shared/services/vehicleService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function AppointmentList() {
  const [appointments, setAppointments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const [appRes, vehicleRes] = await Promise.all([
        appointmentService.getAll(),
        vehicleService.getAll({ size: 1000 })
      ]);
      const data = appRes.data.data || [];
      const sorted = [...data].sort((a, b) => b.id - a.id);
      setAppointments(sorted);
      setVehicles(vehicleRes.data.data || []);
    } catch (err) {
      console.error(err);
      showToast("Thất bại", "Không thể tải danh sách lịch hẹn.", "error");
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAppointments();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSearchChange = (e) => {
    setKeyword(e.target.value);
    setPage(0);
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      const res = await appointmentService.getById(appointmentId);
      const appointmentData = res.data.data;
      await appointmentService.update(appointmentId, {
        ...appointmentData,
        status: newStatus
      });
      showToast("Thành công", "Đã cập nhật trạng thái lịch hẹn.", "success");
      loadAppointments();
    } catch (err) {
      console.error(err);
      showToast("Thất bại", "Không thể cập nhật trạng thái lịch hẹn.", "error");
    }
  };

  const openDeleteModal = (id) => setDeleteModal({ isOpen: true, id });
  const closeDeleteModal = () => setDeleteModal({ isOpen: false, id: null });

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await appointmentService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa lịch hẹn thành công.", "success");
      loadAppointments();
    } catch (err) {
      console.error(err);
      showToast("Thất bại", "Không thể xóa lịch hẹn.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const formatDate = (date) => {
    if (!date) return <span className="muted">—</span>;
    return new Date(date).toLocaleString("vi-VN");
  };

  const columns = [
    {
      header: "#",
      field: "id",
      width: "60px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span>,
    },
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
      render: (row) => (
        <div>
          <div style={{ fontWeight: 500, color: "var(--text-main)" }}>{row.customerName}</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{row.phone}</div>
        </div>
      ),
    },
    {
      header: "Thời gian hẹn",
      field: "appointmentDate",
      render: (row) => formatDate(row.appointmentDate),
    },
    {
      header: "Yêu cầu dịch vụ",
      field: "serviceRequest",
      render: (row) => (
        <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          {row.serviceRequest || <span className="muted">—</span>}
        </span>
      ),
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
        if (row.status === "COMPLETED") {
          badgeStyle.backgroundColor = "#dcfce7";
          badgeStyle.color = "#15803d";
        } else if (row.status === "CONFIRMED") {
          badgeStyle.backgroundColor = "#dbeafe";
          badgeStyle.color = "#1e40af";
        } else if (row.status === "CHECKED_IN") {
          badgeStyle.backgroundColor = "#e0f2fe";
          badgeStyle.color = "#0369a1";
        } else if (row.status === "CANCELLED") {
          badgeStyle.backgroundColor = "#fee2e2";
          badgeStyle.color = "#b91c1c";
        } else {
          badgeStyle.backgroundColor = "#fef3c7";
          badgeStyle.color = "#92400e";
        }
        
        return (
          <select
            value={row.status || "PENDING"}
            onChange={(e) => handleStatusChange(row.id, e.target.value)}
            style={badgeStyle}
          >
            <option value="PENDING" style={{ background: "#fff", color: "#333" }}>Chờ duyệt</option>
            <option value="CONFIRMED" style={{ background: "#fff", color: "#333" }}>Đã xác nhận</option>
            <option value="CHECKED_IN" style={{ background: "#fff", color: "#333" }}>Đã nhận xe</option>
            <option value="COMPLETED" style={{ background: "#fff", color: "#333" }}>Hoàn thành</option>
            <option value="CANCELLED" style={{ background: "#fff", color: "#333" }}>Đã hủy</option>
          </select>
        );
      },
    },
  ];

  // Compute filtered appointments directly during render
  const filteredAppointments = keyword.trim()
    ? appointments.filter(
        (app) =>
          (app.customerName && app.customerName.toLowerCase().includes(keyword.toLowerCase())) ||
          (app.phone && app.phone.includes(keyword)) ||
          (app.licensePlate && app.licensePlate.toLowerCase().includes(keyword.toLowerCase())) ||
          (app.serviceRequest && app.serviceRequest.toLowerCase().includes(keyword.toLowerCase()))
      )
    : appointments;

  const paginatedData = filteredAppointments.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn view" to={`/admin/appointments/${row.id}`} title="Xem chi tiết">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        Xem
      </Link>
      <Link className="action-btn edit" to={`/admin/appointments/edit/${row.id}`} title="Sửa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div>
            <h2>Danh sách đặt lịch hẹn</h2>
            <p>Quản lý và tiếp nhận các yêu cầu đặt lịch hẹn sửa chữa từ khách hàng</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/appointments/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm lịch hẹn
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ maxWidth: 460, flex: 1 }}>
          <div className="search-bar-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input
            className="search-bar-input"
            type="text"
            placeholder="Tìm kiếm theo tên khách hàng, số điện thoại, biển số xe..."
            value={keyword}
            onChange={handleSearchChange}
          />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tổng cộng: ${filteredAppointments.length} lịch hẹn`}
        </div>
      </div>

      <DataTable
        columns={columns}
        data={paginatedData}
        loading={loading}
        actions={renderActions}
        emptyMessage="Không có lịch hẹn nào."
      />

      {!loading && filteredAppointments.length > 0 && (
        <Pagination
          page={page}
          pageSize={pageSize}
          dataLength={filteredAppointments.length}
          onPageChange={setPage}
        />
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa lịch hẹn"
        message="Bạn có chắc chắn muốn xóa lịch hẹn này không? Hành động này không thể hoàn tác."
        confirmText="Xóa lịch hẹn"
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        type="danger"
      />
    </div>
  );
}

export default AppointmentList;
