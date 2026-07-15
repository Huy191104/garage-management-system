import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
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
import { useToast } from "../../../shared/components/common/Toast";

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("vi-VN") + " ₫";
}

function RepairOrderCreate() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [allParts, setAllParts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [allAppointments, setAllAppointments] = useState([]);
  const [appointmentServiceHint, setAppointmentServiceHint] = useState("");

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
    status: "PENDING" 
  });
  
  // Local lists for services and parts
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedParts, setSelectedParts] = useState([]);

  // Sub-forms for adding items
  const [serviceForm, setServiceForm] = useState({ serviceId: "" });
  const [partForm, setPartForm] = useState({ partId: "", quantity: 1 });

  // Search filter keywords
  const [serviceSearch, setServiceSearch] = useState("");
  const [partSearch, setPartSearch] = useState("");

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [vehicleRes, userRes, servicesList, partsList, appointmentRes] = await Promise.all([
        vehicleService.getAll(),
        userService.getAll(),
        repairService.getAll(),
        partService.getAll(),
        appointmentService.getAll().catch(() => ({ data: { data: [] } }))
      ]);
      setVehicles(vehicleRes.data.data || []);
      setUsers((userRes.data.data || []).filter((u) => u.role === "TECHNICIAN"));
      setAllServices(servicesList.data.data || []);
      setAllParts(partsList.data.data || []);
      setAllAppointments(appointmentRes.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải danh sách cấu hình phiếu sửa chữa.", "error");
    } finally {
      setLoading(false);
    }
  };

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleVehicleChange = (e) => {
    const newVehicleId = e.target.value;
    setForm((prev) => ({ ...prev, vehicleId: newVehicleId }));
    if (errors.vehicleId) setErrors((prev) => ({ ...prev, vehicleId: "" }));
    setAppointmentServiceHint("");

    if (!newVehicleId) return;

    // Find latest CONFIRMED or CHECKED_IN appointment for this vehicle
    const vehicleAppointments = allAppointments
      .filter(app =>
        String(app.vehicleId) === String(newVehicleId) &&
        (app.status === "CONFIRMED" || app.status === "CHECKED_IN")
      )
      .sort((a, b) => new Date(b.appointmentDate) - new Date(a.appointmentDate));

    if (vehicleAppointments.length === 0) return;

    const latestAppointment = vehicleAppointments[0];
    const rawServiceRequest = latestAppointment.serviceRequest || "";

    if (!rawServiceRequest.trim()) return;

    // Split service names and match against allServices list
    const requestedNames = rawServiceRequest.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
    const matched = [];

    for (const name of requestedNames) {
      const found = allServices.find(s =>
        s.serviceName.toLowerCase().includes(name) || name.includes(s.serviceName.toLowerCase())
      );
      if (found && !matched.some(m => String(m.serviceId) === String(found.id))) {
        matched.push({
          id: Date.now() + found.id,
          serviceId: found.id,
          serviceName: found.serviceName,
          price: found.price,
          totalPrice: found.price
        });
      }
    }

    if (matched.length > 0) {
      setSelectedServices(matched);
      setAppointmentServiceHint(`Đã tự động điền ${matched.length} dịch vụ từ lịch hẹn #${latestAppointment.id} ("${rawServiceRequest}")`);
    }
  };

  const addService = (e) => {
    e.preventDefault();
    if (!serviceForm.serviceId) {
      showToast("Cảnh báo", "Vui lòng chọn dịch vụ trước.", "warning");
      return;
    }
    const selectedSrv = allServices.find((s) => String(s.id) === String(serviceForm.serviceId));
    if (selectedSrv) {
      if (selectedServices.some((s) => String(s.serviceId) === String(selectedSrv.id))) {
        showToast("Cảnh báo", "Dịch vụ này đã được thêm.", "warning");
        return;
      }
      setSelectedServices([...selectedServices, {
        id: Date.now(),
        serviceId: selectedSrv.id,
        serviceName: selectedSrv.serviceName,
        price: selectedSrv.price,
        totalPrice: selectedSrv.price
      }]);
      setServiceForm({ serviceId: "" });
    }
  };

  const removeService = (tempId) => {
    setSelectedServices(selectedServices.filter((s) => s.id !== tempId));
  };

  const addPart = (e) => {
    e.preventDefault();
    if (!partForm.partId) {
      showToast("Cảnh báo", "Vui lòng chọn phụ tùng.", "warning");
      return;
    }
    if (Number(partForm.quantity) <= 0) {
      showToast("Cảnh báo", "Số lượng phải ít nhất là 1.", "warning");
      return;
    }

    const selectedPt = allParts.find((p) => String(p.id) === String(partForm.partId));
    if (selectedPt) {
      if (Number(selectedPt.quantity) < Number(partForm.quantity)) {
        showToast("Cảnh báo", `Không đủ hàng tồn kho. Chỉ còn ${selectedPt.quantity} sản phẩm.`, "warning");
        return;
      }
      if (selectedParts.some((p) => String(p.partId) === String(selectedPt.id))) {
        showToast("Cảnh báo", "Phụ tùng này đã được thêm.", "warning");
        return;
      }
      setSelectedParts([...selectedParts, {
        id: Date.now(),
        partId: selectedPt.id,
        partName: selectedPt.partName,
        salePrice: selectedPt.salePrice,
        quantity: Number(partForm.quantity),
        totalPrice: Number(selectedPt.salePrice) * Number(partForm.quantity)
      }]);
      setPartForm({ partId: "", quantity: 1 });
    }
  };

  const removePart = (tempId) => {
    setSelectedParts(selectedParts.filter((p) => p.id !== tempId));
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.vehicleId) tempErrors.vehicleId = "Vui lòng chọn xe";
    if (!form.staffId) tempErrors.staffId = "Vui lòng chỉ định kỹ thuật viên";
    if (!form.createdDate) tempErrors.createdDate = "Ngày tạo là bắt buộc";
    if (!form.expectedDate) tempErrors.expectedDate = "Ngày hoàn thành dự kiến là bắt buộc";
    else if (new Date(form.expectedDate) < new Date(form.createdDate)) tempErrors.expectedDate = "Ngày dự kiến không thể trước ngày tạo";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      // 1. Create repair order
      const res = await repairOrderService.create({ 
        ...form, 
        vehicleId: Number(form.vehicleId), 
        staffId: Number(form.staffId),
        note: "" // Note replaced by services list
      });
      const orderId = res.data.data.id;

      // 2. Save services sequentially
      for (const s of selectedServices) {
        await repairOrderServiceDetailService.create({
          repairOrderId: Number(orderId),
          serviceId: Number(s.serviceId),
          quantity: 1
        });
      }

      // 3. Save parts sequentially
      for (const p of selectedParts) {
        await repairOrderPartService.create({
          repairOrderId: Number(orderId),
          partId: Number(p.partId),
          quantity: Number(p.quantity)
        });
      }

      // 4. Send email notification asynchronously/silently
      repairOrderService.sendCreatedEmail(orderId).catch(err => {
        console.error("Failed to send repair order email notification", err);
      });

      showToast("Thành công", "Đã tạo phiếu sửa chữa thành công.", "success");
      navigate("/admin/repair-orders");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể lưu phiếu sửa chữa.", "error");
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

  const vehicleOptions = vehicles.map((v) => ({ value: v.id, label: `${v.licensePlate} (${v.brandName} ${v.model})` }));
  const staffOptions = users.map((u) => ({ value: u.id, label: u.fullName }));
  const statusOptions = [{ value: "PENDING", label: "CHỜ XỬ LÝ" }, { value: "PROCESSING", label: "ĐANG SỬA CHỮA" }, { value: "DONE", label: "HOÀN THÀNH" }];

  const servicesTotal = selectedServices.reduce((sum, s) => sum + Number(s.totalPrice || 0), 0);
  const partsTotal = selectedParts.reduce((sum, p) => sum + Number(p.totalPrice || 0), 0);
  const grandTotal = servicesTotal + partsTotal;

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải cấu hình...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/repair-orders">Phiếu sửa chữa</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Tạo phiếu sửa chữa mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            </div>
            <div>
              <div className="form-card-title">Tạo phiếu sửa chữa</div>
              <div className="form-card-subtitle">Lên lịch sửa chữa xe mới, chỉ định dịch vụ và linh kiện thay thế</div>
            </div>
            <div style={{ marginLeft: "auto", fontSize: "16px", fontWeight: 700, color: "var(--success)" }}>
              Tổng chi phí: {formatCurrency(grandTotal)}
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <SelectInput label="Xe sửa chữa" name="vehicleId" value={form.vehicleId} onChange={handleVehicleChange} options={vehicleOptions} error={errors.vehicleId} required placeholder="Chọn xe" />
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
                  <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--primary)" }}>Tổng dịch vụ: {formatCurrency(servicesTotal)}</span>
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
                  <button type="button" onClick={addService} className="btn-primary" style={{ whiteSpace: "nowrap", height: "42px", padding: "0 16px" }}>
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
                      {selectedServices.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 500 }}>{item.serviceName}</td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>{formatCurrency(item.price)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button type="button" className="action-btn delete" onClick={() => removeService(item.id)} title="Xóa">
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                      {selectedServices.length === 0 && (
                        <tr>
                          <td colSpan="3" style={{ textAlign: "center", color: "var(--text-muted)", padding: "20px" }}>
                            Chưa chọn dịch vụ nào.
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
                  <button type="button" onClick={addPart} className="btn-primary" style={{ whiteSpace: "nowrap", height: "42px", padding: "0 16px" }}>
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
                      {selectedParts.map((item) => (
                        <tr key={item.id}>
                          <td style={{ fontWeight: 500 }}>{item.partName}</td>
                          <td style={{ textAlign: "center" }}><span className="badge info">{item.quantity}</span></td>
                          <td style={{ textAlign: "right" }}>{formatCurrency(item.salePrice)}</td>
                          <td style={{ textAlign: "right", fontWeight: 600 }}>{formatCurrency(item.totalPrice)}</td>
                          <td style={{ textAlign: "right" }}>
                            <button type="button" className="action-btn delete" onClick={() => removePart(item.id)} title="Xóa">
                              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                      {selectedParts.length === 0 && (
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

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/repair-orders")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang lưu...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu phiếu sửa chữa</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default RepairOrderCreate;