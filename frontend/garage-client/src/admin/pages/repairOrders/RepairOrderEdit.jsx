import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import repairOrderServiceDetailService from "../../../shared/services/repairOrderServiceDetailService";
import repairOrderPartService from "../../../shared/services/repairOrderPartService";
import repairService from "../../../shared/services/repairServiceService";
import partService from "../../../shared/services/partService";
import vehicleService from "../../../shared/services/vehicleService";
import userService from "../../../shared/services/userService";
import appointmentService from "../../../shared/services/appointmentService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import { useToast } from "../../../shared/components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function RepairOrderEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [parts, setParts] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [allParts, setAllParts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [addingService, setAddingService] = useState(false);
  const [addingPart, setAddingPart] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, type: "", id: null });
  const [allAppointments, setAllAppointments] = useState([]);
  const [appointmentServiceHint, setAppointmentServiceHint] = useState("");
  const [syncingServices, setSyncingServices] = useState(false);

  const getLocalDateTimeString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const [form, setForm] = useState({
    vehicleId: "",
    staffId: "",
    createdDate: getLocalDateTimeString(),
    expectedDate: "",
    status: "",
    note: "",
  });

  const [serviceForm, setServiceForm] = useState({ serviceId: "" });
  const [partForm, setPartForm] = useState({ partId: "", quantity: 1 });

  // Search filter keywords
  const [serviceSearch, setServiceSearch] = useState("");
  const [partSearch, setPartSearch] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [orderRes, vehicleRes, userRes, serviceRes, partRes, servicesList, partsList, appointmentRes] = await Promise.all([
        repairOrderService.getById(id),
        vehicleService.getAll(),
        userService.getAll(),
        repairOrderServiceDetailService.getAll(),
        repairOrderPartService.getAll(),
        repairService.getAll(),
        partService.getAll(),
        appointmentService.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      const orderData = orderRes.data.data;
      const formatDateTimeLocal = (dateStr) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        const pad = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      };

      setForm({
        vehicleId: orderData.vehicleId || "",
        staffId: orderData.staffId || "",
        createdDate: formatDateTimeLocal(orderData.createdDate || new Date()),
        expectedDate: formatDateTimeLocal(orderData.expectedDate),
        status: orderData.status || "",
        note: ""
      });

      setVehicles(vehicleRes.data.data || []);
      setUsers((userRes.data.data || []).filter((u) => u.role === "TECHNICIAN"));
      setServices((serviceRes.data.data || []).filter((item) => item.repairOrderId == id));
      setParts((partRes.data.data || []).filter((item) => item.repairOrderId == id));
      setAllServices(servicesList.data.data || []);
      setAllParts(partsList.data.data || []);
      setAllAppointments(appointmentRes.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải thông tin chi tiết phiếu sửa chữa.", "error");
    } finally {
      setLoading(false);
    }
  };

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  // Sync helper: match serviceRequest names against allServices
  const getMatchedServicesFromAppointment = (vehicleId) => {
    const vehicleAppointments = allAppointments
      .filter(app =>
        String(app.vehicleId) === String(vehicleId) &&
        (app.status === "CONFIRMED" || app.status === "CHECKED_IN")
      )
      .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));

    if (vehicleAppointments.length === 0) return null;

    const latestAppointment = vehicleAppointments[0];
    const rawServiceRequest = latestAppointment.serviceRequest || "";
    if (!rawServiceRequest.trim()) return null;

    const requestedNames = rawServiceRequest.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    const matched = [];
    for (const name of requestedNames) {
      const found = allServices.find(s =>
        s.serviceName.toLowerCase().includes(name) || name.includes(s.serviceName.toLowerCase())
      );
      if (found && !matched.some(m => m.id === found.id)) {
        matched.push(found);
      }
    }
    return { appointment: latestAppointment, matched, rawServiceRequest };
  };

  // For Edit page: sync matched services to backend
  const syncFromAppointment = async () => {
    if (!form.vehicleId) {
      showToast("Cảnh báo", "Vui lòng chọn xe trước.", "warning");
      return;
    }
    const result = getMatchedServicesFromAppointment(form.vehicleId);
    if (!result || result.matched.length === 0) {
      showToast("Thông báo", "Không tìm thấy lịch hẹn đã xác nhận cho xe này hoặc không khớp dịch vụ nào.", "info");
      return;
    }

    setSyncingServices(true);
    try {
      let addedCount = 0;
      for (const svc of result.matched) {
        if (!services.some(s => String(s.serviceId) === String(svc.id))) {
          await repairOrderServiceDetailService.create({
            repairOrderId: Number(id),
            serviceId: Number(svc.id),
            quantity: 1
          });
          addedCount++;
        }
      }
      if (addedCount > 0) {
        const updatedSrvRes = await repairOrderServiceDetailService.getAll();
        setServices((updatedSrvRes.data.data || []).filter(item => item.repairOrderId == id));
        setAppointmentServiceHint(`Đã đồng bộ ${addedCount} dịch vụ từ lịch hẹn #${result.appointment.id}: "${result.rawServiceRequest}"`);
        showToast("Đã đồng bộ", `Thêm ${addedCount} dịch vụ từ lịch hẹn vào phiếu.`, "success");
      } else {
        showToast("Thông báo", "Tất cả dịch vụ từ lịch hẹn đã có trong phiếu.", "info");
      }
    } catch (err) {
      showToast("Lỗi", "Không thể đồng bộ dịch vụ từ lịch hẹn.", "error");
    } finally {
      setSyncingServices(false);
    }
  };

  const addService = async (e) => {
    e.preventDefault();
    if (!serviceForm.serviceId) {
      showToast("Cảnh báo", "Vui lòng chọn dịch vụ trước.", "warning");
      return;
    }
    if (services.some((s) => String(s.serviceId) === String(serviceForm.serviceId))) {
      showToast("Cảnh báo", "Dịch vụ này đã có trong phiếu sửa chữa.", "warning");
      return;
    }

    setAddingService(true);
    try {
      await repairOrderServiceDetailService.create({
        repairOrderId: Number(id),
        serviceId: Number(serviceForm.serviceId),
        quantity: 1,
      });
      showToast("Thành công", "Đã gán dịch vụ sửa chữa vào phiếu.", "success");
      setServiceForm({ serviceId: "" });
      // Reload details/parts/services from server
      const updatedSrvRes = await repairOrderServiceDetailService.getAll();
      setServices((updatedSrvRes.data.data || []).filter((item) => item.repairOrderId == id));
    } catch (err) {
      showToast("Lỗi", "Không thể gán dịch vụ.", "error");
    } finally {
      setAddingService(false);
    }
  };

  const addPart = async (e) => {
    e.preventDefault();
    if (!partForm.partId) {
      showToast("Cảnh báo", "Vui lòng chọn phụ tùng.", "warning");
      return;
    }
    if (Number(partForm.quantity) <= 0) {
      showToast("Cảnh báo", "Số lượng phải ít nhất là 1.", "warning");
      return;
    }
    if (parts.some((p) => String(p.partId) === String(partForm.partId))) {
      showToast("Cảnh báo", "Phụ tùng này đã có trong phiếu sửa chữa.", "warning");
      return;
    }

    const selectedPart = allParts.find((p) => p.id == partForm.partId);
    if (selectedPart && Number(selectedPart.quantity) < Number(partForm.quantity)) {
      showToast("Cảnh báo", `Không đủ hàng tồn kho. Chỉ còn ${selectedPart.quantity} sản phẩm.`, "warning");
      return;
    }

    setAddingPart(true);
    try {
      await repairOrderPartService.create({
        repairOrderId: Number(id),
        partId: Number(partForm.partId),
        quantity: Number(partForm.quantity),
      });
      showToast("Thành công", "Đã thêm phụ tùng vào phiếu sửa chữa.", "success");
      setPartForm({ partId: "", quantity: 1 });
      // Reload parts from server
      const updatedPartRes = await repairOrderPartService.getAll();
      setParts((updatedPartRes.data.data || []).filter((item) => item.repairOrderId == id));
    } catch (err) {
      showToast("Lỗi", "Không thể gán phụ tùng vào phiếu.", "error");
    } finally {
      setAddingPart(false);
    }
  };

  const openDeleteModal = (type, detailId) => {
    setDeleteModal({ isOpen: true, type, id: detailId });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, type: "", id: null });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      if (deleteModal.type === "service") {
        await repairOrderServiceDetailService.remove(deleteModal.id);
        showToast("Thành công", "Đã xóa dịch vụ khỏi phiếu.", "success");
        const updatedSrvRes = await repairOrderServiceDetailService.getAll();
        setServices((updatedSrvRes.data.data || []).filter((item) => item.repairOrderId == id));
      } else {
        await repairOrderPartService.remove(deleteModal.id);
        showToast("Thành công", "Đã trả lại phụ tùng gán vào kho.", "success");
        const updatedPartRes = await repairOrderPartService.getAll();
        setParts((updatedPartRes.data.data || []).filter((item) => item.repairOrderId == id));
      }
    } catch (err) {
      showToast("Lỗi", "Không thể xóa mục liên kết này.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.vehicleId) tempErrors.vehicleId = "Vui lòng chọn xe";
    if (!form.staffId) tempErrors.staffId = "Vui lòng chỉ định kỹ thuật viên";
    if (!form.createdDate) tempErrors.createdDate = "Ngày tạo là bắt buộc";
    if (!form.expectedDate) tempErrors.expectedDate = "Ngày hoàn thành dự kiến là bắt buộc";
    else if (new Date(form.expectedDate) < new Date(form.createdDate)) {
      tempErrors.expectedDate = "Ngày dự kiến không thể trước ngày tạo";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await repairOrderService.update(id, {
        ...form,
        vehicleId: Number(form.vehicleId),
        staffId: Number(form.staffId),
        note: "" // Note replaced by services/parts list
      });
      showToast("Thành công", "Đã cập nhật phiếu sửa chữa thành công.", "success");
      navigate("/admin/repair-orders");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật phiếu sửa chữa.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedVehicle = vehicles.find((v) => String(v.id) === String(form.vehicleId));
  const customerName = selectedVehicle ? selectedVehicle.customerName : "";
  const vehicleBrandName = selectedVehicle ? selectedVehicle.brandName : null;

  // Filter parts by brand and search keyword
  const filteredParts = allParts.filter((part) => {
    if (!vehicleBrandName) return true;
    return !part.vehicleBrandName || part.vehicleBrandName.toLowerCase() === vehicleBrandName.toLowerCase();
  });

  const searchedParts = filteredParts.filter((part) =>
    part.partName.toLowerCase().includes(partSearch.toLowerCase())
  );

  const searchedServices = allServices.filter((srv) =>
    srv.serviceName.toLowerCase().includes(serviceSearch.toLowerCase())
  );

  const vehicleOptions = vehicles.map((v) => ({
    value: v.id,
    label: `${v.licensePlate} (${v.brandName} ${v.model})`,
  }));

  const staffOptions = users.map((u) => ({
    value: u.id,
    label: u.fullName,
  }));

  const statusOptions = [
    { value: "PENDING", label: "CHỜ XỬ LÝ" },
    { value: "PROCESSING", label: "ĐANG SỬA CHỮA" },
    { value: "DONE", label: "HOÀN THÀNH" },
  ];

  const servicesTotal = services.reduce((sum, s) => sum + Number(s.totalPrice || 0), 0);
  const partsTotal = parts.reduce((sum, p) => sum + Number(p.totalPrice || 0), 0);
  const grandTotal = servicesTotal + partsTotal;

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin phiếu sửa chữa...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/repair-orders">Phiếu sửa chữa</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Chỉnh sửa phiếu sửa chữa #{id}</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          {/* Form Header */}
          <div className="form-card-header">
            <div className="form-card-header-icon" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
              </svg>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="form-card-title">Chỉnh sửa phiếu sửa chữa #{id}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "11px", fontWeight: 700, border: "1px solid rgba(245, 158, 11, 0.2)" }}>ĐANG CHỈNH SỬA</span>
              </div>
              <div className="form-card-subtitle">Chỉnh sửa lịch hẹn, trạng thái, hoặc bổ sung công việc và phụ tùng</div>
            </div>
            <div style={{ marginLeft: "auto", fontSize: "16px", fontWeight: 700, color: "var(--success)" }}>
              Tổng chi phí: {formatCurrency(grandTotal)}
            </div>
          </div>

          {/* Form Body */}
          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <SelectInput label="Xe sửa chữa" name="vehicleId" value={form.vehicleId} onChange={change} options={vehicleOptions} error={errors.vehicleId} required placeholder="Chọn xe" />
              <FormInput label="Chủ xe / Tên khách hàng" name="customerName" value={customerName || "Chưa chọn xe"} readOnly style={{ backgroundColor: "var(--bg-subtle)", cursor: "not-allowed" }} />

              <SelectInput label="Kỹ thuật viên phụ trách" name="staffId" value={form.staffId} onChange={change} options={staffOptions} error={errors.staffId} required placeholder="Chọn kỹ thuật viên" />
              <FormInput label="Ngày lập phiếu" name="createdDate" type="datetime-local" value={form.createdDate} onChange={change} error={errors.createdDate} required />
              
              <FormInput label="Ngày hẹn trả xe" name="expectedDate" type="datetime-local" value={form.expectedDate} onChange={change} error={errors.expectedDate} required />

              <div style={{ gridColumn: "1 / -1", borderTop: "1.5px dashed var(--border)", margin: "10px 0" }}></div>

              {/* Appointment service hint banner */}
              {appointmentServiceHint && (
                <div style={{
                  gridColumn: "1 / -1",
                  background: "linear-gradient(135deg, #e0f2fe 0%, #dbeafe 100%)",
                  border: "1px solid #bfdbfe",
                  borderRadius: "var(--radius-md)",
                  padding: "10px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "13px",
                  color: "#1e40af",
                  fontWeight: 500
                }}>
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  {appointmentServiceHint}
                  <button
                    type="button"
                    onClick={() => setAppointmentServiceHint("")}
                    style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "#1e40af", fontWeight: 700, fontSize: "14px" }}
                  >✕</button>
                </div>
              )}

              {/* Services Block */}
              <div style={{ gridColumn: "1 / -1" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <h4 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-main)", display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                    Công việc & Dịch vụ sửa chữa
                  </h4>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <button
                      type="button"
                      onClick={syncFromAppointment}
                      disabled={syncingServices}
                      title="Đồng bộ dịch vụ từ lịch hẹn gần nhất"
                      style={{
                        display: "inline-flex", alignItems: "center", gap: "6px",
                        background: "#e0f2fe", color: "#0369a1", border: "1px solid #bae6fd",
                        borderRadius: "var(--radius-md)", padding: "5px 12px",
                        fontSize: "12px", fontWeight: 600, cursor: "pointer"
                      }}
                    >
                      <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M23 4v6h-6"/><path d="M1 20v-6h6"/>
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                      </svg>
                      {syncingServices ? "Đang đồng bộ..." : "Đồng bộ từ lịch hẹn"}
                    </button>
                    <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--primary)" }}>Tổng dịch vụ: {formatCurrency(servicesTotal)}</span>
                  </div>
                </div>
                
                <div style={{ display: "flex", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="🔍 Tìm nhanh..."
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    className="form-control"
                    style={{
                      width: "160px",
                      height: "42px",
                      padding: "0 12px",
                      border: "1.5px solid var(--border)",
                      borderRadius: "var(--radius-md)",
                      outline: "none",
                      backgroundColor: "#fff",
                      fontSize: "14px"
                    }}
                  />
                  <select
                    className="form-control"
                    value={serviceForm.serviceId}
                    onChange={(e) => setServiceForm({ serviceId: e.target.value })}
                    style={{ flex: 1, height: "42px", padding: "0 12px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", outline: "none", backgroundColor: "#fff" }}
                  >
                    <option value="">Chọn dịch vụ ({searchedServices.length} kết quả)...</option>
                    {searchedServices.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.serviceName} ({formatCurrency(item.price)})
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={addService} className="btn-primary" disabled={addingService} style={{ whiteSpace: "nowrap", height: "42px", padding: "0 16px" }}>
                    + Thêm công việc
                  </button>
                </div>

                <div className="table-wrap" style={{ marginTop: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tên dịch vụ</th>
                        <th style={{ textAlign: "right" }}>Đơn giá</th>
                        <th style={{ width: "80px", textAlign: "right" }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 500 }}>{item.serviceName}</td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>{formatCurrency(item.totalPrice)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button type="button" className="action-btn delete" onClick={() => openDeleteModal("service", item.id)} title="Xóa">
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                      {services.length === 0 && (
                        <tr>
                          <td colSpan="3" style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>
                            Chưa gán công việc nào.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ gridColumn: "1 / -1", borderTop: "1.5px dashed var(--border)", margin: "10px 0" }}></div>

              {/* Parts Block */}
              <div style={{ gridColumn: "1 / -1" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                  <h4 style={{ fontSize: "15px", fontWeight: 700, color: "var(--text-main)", display: "flex", alignItems: "center", gap: "8px" }}>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="var(--primary)" strokeWidth="2" fill="none"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" /><polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" /></svg>
                    Phụ tùng thay thế gán vào
                  </h4>
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--primary)" }}>Tổng phụ tùng: {formatCurrency(partsTotal)}</span>
                </div>
                
                <div style={{ display: "flex", gap: "10px", marginBottom: "14px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="🔍 Tìm nhanh..."
                    value={partSearch}
                    onChange={(e) => setPartSearch(e.target.value)}
                    className="form-control"
                    style={{
                      width: "160px",
                      height: "42px",
                      padding: "0 12px",
                      border: "1.5px solid var(--border)",
                      borderRadius: "var(--radius-md)",
                      outline: "none",
                      backgroundColor: "#fff",
                      fontSize: "14px"
                    }}
                  />
                  <select
                    className="form-control"
                    value={partForm.partId}
                    onChange={(e) => setPartForm({ ...partForm, partId: e.target.value })}
                    style={{ flex: 2, height: "42px", padding: "0 12px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", outline: "none", backgroundColor: "#fff" }}
                  >
                    <option value="">Chọn phụ tùng ({searchedParts.length} kết quả)...</option>
                    {searchedParts.map((item) => (
                      <option key={item.id} value={item.id} disabled={Number(item.quantity) <= 0}>
                        {item.partName} - {formatCurrency(item.salePrice)} ({item.quantity} tồn kho)
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    className="form-control"
                    value={partForm.quantity}
                    onChange={(e) => setPartForm({ ...partForm, quantity: e.target.value })}
                    style={{ width: "70px", flex: 0, height: "42px", padding: "0 10px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", outline: "none" }}
                    min="1"
                  />
                  <button type="button" onClick={addPart} className="btn-primary" disabled={addingPart} style={{ whiteSpace: "nowrap", height: "42px", padding: "0 16px" }}>
                    + Thêm phụ tùng
                  </button>
                </div>

                <div className="table-wrap" style={{ marginTop: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tên phụ tùng</th>
                        <th style={{ textAlign: "center" }}>Số lượng</th>
                        <th style={{ textAlign: "right" }}>Đơn giá</th>
                        <th style={{ textAlign: "right" }}>Thành tiền</th>
                        <th style={{ width: "80px", textAlign: "right" }}>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parts.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 500 }}>{item.partName}</td>
                          <td style={{ textAlign: "center" }}><span className="badge info">{item.quantity}</span></td>
                          <td style={{ textAlign: "right" }}>{formatCurrency(item.salePrice)}</td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>{formatCurrency(item.totalPrice)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button type="button" className="action-btn delete" onClick={() => openDeleteModal("part", item.id)} title="Xóa">
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                      {parts.length === 0 && (
                        <tr>
                          <td colSpan="5" style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>
                            Chưa thêm phụ tùng nào.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Form Footer */}
          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/repair-orders")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="19" y1="12" x2="5" y2="12"/>
                <polyline points="12 19 5 12 12 5"/>
              </svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                  Đang cập nhật...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Cập nhật phiếu sửa chữa
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa mục đã gán"
        message={`Bạn có chắc chắn muốn xóa ${deleteModal.type === "service" ? "dịch vụ sửa chữa" : "phụ tùng thay thế"} này khỏi phiếu sửa chữa không?`}
        onConfirm={handleDeleteConfirm}
        onCancel={closeDeleteModal}
        confirmText="Xóa bỏ"
        type="danger"
      />
    </div>
  );
}

export default RepairOrderEdit;