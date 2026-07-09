import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import appointmentService from "../../../shared/services/appointmentService";
import vehicleService from "../../../shared/services/vehicleService";
import customerService from "../../../shared/services/customerService";
import repairServiceService from "../../../shared/services/repairServiceService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function AppointmentEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [repairServices, setRepairServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [form, setForm] = useState({
    vehicleId: "",
    appointmentDate: "",
    customerName: "",
    phone: "",
    serviceRequest: "",
    status: "PENDING",
    note: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [appointmentRes, vehicleRes, customerRes, servicesRes] = await Promise.all([
        appointmentService.getById(id),
        vehicleService.getAll({ size: 1000 }),
        customerService.getAll({ size: 1000 }),
        repairServiceService.getAll({ size: 1000 }),
      ]);

      const appointment = appointmentRes.data.data;
      
      // Format LocalDateTime string for datetime-local input (YYYY-MM-DDTHH:mm)
      let formattedDate = "";
      if (appointment.appointmentDate) {
        formattedDate = new Date(appointment.appointmentDate).toISOString().slice(0, 16);
      }

      setForm({
        vehicleId: appointment.vehicleId || "",
        appointmentDate: formattedDate,
        customerName: appointment.customerName || "",
        phone: appointment.phone || "",
        serviceRequest: appointment.serviceRequest || "",
        status: appointment.status || "PENDING",
        note: appointment.note || "",
      });

      setVehicles(vehicleRes.data.data || []);
      setCustomers(customerRes.data.data || []);
      setRepairServices(servicesRes.data.data || []);

      if (appointment.serviceRequest) {
        const initialSelected = appointment.serviceRequest.split(", ").map(s => s.trim());
        setSelectedServices(initialSelected);
      }
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải thông tin lịch hẹn hoặc cấu hình dữ liệu.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));

    // Auto-fill logic on vehicle change
    if (name === "vehicleId") {
      const selectedVehicle = vehicles.find((v) => String(v.id) === String(value));
      if (selectedVehicle) {
        const owner = customers.find((c) => c.id === selectedVehicle.customerId);
        setForm((prev) => ({
          ...prev,
          customerName: owner ? owner.fullName : (selectedVehicle.customerName || ""),
          phone: owner ? owner.phone : "",
        }));
      }
    }
  };

  const handleServiceToggle = (serviceName) => {
    let updated;
    if (selectedServices.includes(serviceName)) {
      updated = selectedServices.filter(s => s !== serviceName);
    } else {
      updated = [...selectedServices, serviceName];
    }
    setSelectedServices(updated);
    setForm(prev => ({ ...prev, serviceRequest: updated.join(", ") }));
    if (errors.serviceRequest) setErrors(prev => ({ ...prev, serviceRequest: "" }));
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.vehicleId) tempErrors.vehicleId = "Vui lòng chọn xe đặt lịch";
    if (!form.appointmentDate) tempErrors.appointmentDate = "Thời gian hẹn là bắt buộc";
    if (!form.customerName.trim()) tempErrors.customerName = "Tên khách hàng là bắt buộc";
    if (!form.phone.trim()) tempErrors.phone = "Số điện thoại là bắt buộc";
    if (!form.serviceRequest.trim()) tempErrors.serviceRequest = "Vui lòng chọn ít nhất một dịch vụ";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        vehicleId: Number(form.vehicleId),
      };
      await appointmentService.update(id, payload);
      showToast("Thành công", "Đã cập nhật lịch hẹn thành công.", "success");
      navigate("/admin/appointments");
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật lịch hẹn.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const vehicleOptions = vehicles.map((v) => ({
    value: v.id,
    label: `${v.licensePlate} — ${v.brandName} ${v.model} (${v.customerName || "Chưa có chủ xe"})`,
  }));

  const statusOptions = [
    { value: "PENDING", label: "Chờ duyệt (Pending)" },
    { value: "CONFIRMED", label: "Đã xác nhận (Confirmed)" },
    { value: "COMPLETED", label: "Hoàn thành (Completed)" },
    { value: "CANCELLED", label: "Hủy lịch (Cancelled)" },
  ];

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin lịch hẹn...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/appointments">Danh sách lịch hẹn</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <Link className="breadcrumb-link" to={`/admin/appointments/${id}`}>Lịch hẹn #{id}</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa lịch hẹn #{id}</div>
              <div className="form-card-subtitle">Cập nhật thời gian, thông tin hoặc trạng thái lịch hẹn</div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "12px", fontWeight: 700, border: "1px solid #fde68a" }}>
                ĐANG CHỈNH SỬA
              </span>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <SelectInput
                label="Chọn xe sửa chữa"
                name="vehicleId"
                value={form.vehicleId}
                onChange={handleChange}
                options={vehicleOptions}
                error={errors.vehicleId}
                required
                placeholder="Tìm và chọn xe sửa chữa..."
              />

              <div className="form-grid-2" style={{ gap: "20px" }}>
                <FormInput
                  label="Tên khách hàng"
                  name="customerName"
                  value={form.customerName}
                  onChange={handleChange}
                  error={errors.customerName}
                  required
                />

                <FormInput
                  label="Số điện thoại"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  required
                />
              </div>

              <div className="field" style={{ maxWidth: "48%" }}>
                <label htmlFor="appointmentDate">Thời gian hẹn *</label>
                <input
                  id="appointmentDate"
                  type="datetime-local"
                  name="appointmentDate"
                  value={form.appointmentDate}
                  onChange={handleChange}
                  style={{
                    border: "1.5px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    padding: "10px 14px",
                    fontSize: "14px",
                    outline: "none",
                    background: "var(--bg-card)",
                    color: "var(--text-main)",
                    transition: "all 0.2s",
                    width: "100%"
                  }}
                />
                {errors.appointmentDate && <span className="error-text" style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px" }}>{errors.appointmentDate}</span>}
              </div>

              <div className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "8px" }}>Yêu cầu dịch vụ (Chọn từ danh sách) *</label>
                <div style={{ 
                  display: "grid", 
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", 
                  gap: "10px", 
                  maxHeight: "180px", 
                  overflowY: "auto", 
                  border: "1.5px solid var(--border)", 
                  borderRadius: "var(--radius-md)", 
                  padding: "12px", 
                  background: "var(--bg-card)" 
                }}>
                  {repairServices.length === 0 ? (
                    <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>Không tìm thấy dịch vụ nào.</span>
                  ) : (
                    repairServices.map((s) => (
                      <label key={s.id} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", color: "var(--text-main)", cursor: "pointer", userSelect: "none" }}>
                        <input
                          type="checkbox"
                          checked={selectedServices.includes(s.serviceName)}
                          onChange={() => handleServiceToggle(s.serviceName)}
                          style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "var(--primary)" }}
                        />
                        {s.serviceName}
                      </label>
                    ))
                  )}
                </div>
                {errors.serviceRequest && <span className="error-text" style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.serviceRequest}</span>}
                {form.serviceRequest && (
                  <div style={{ marginTop: "8px", fontSize: "13px", color: "var(--text-muted)" }}>
                    <strong>Dịch vụ đã chọn:</strong> {form.serviceRequest}
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="note">Ghi chú thêm</label>
                <textarea
                  id="note"
                  name="note"
                  value={form.note}
                  onChange={handleChange}
                  rows={3}
                  style={{
                    border: "1.5px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    padding: "10px 14px",
                    fontFamily: "inherit",
                    fontSize: "14px",
                    outline: "none",
                    background: "var(--bg-card)",
                    color: "var(--text-main)",
                    resize: "vertical",
                    transition: "all 0.2s",
                  }}
                />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/appointments")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang lưu...</>
              ) : (
                <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu thay đổi</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AppointmentEdit;
