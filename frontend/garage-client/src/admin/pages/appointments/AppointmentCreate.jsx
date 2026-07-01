import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import appointmentService from "../../../shared/services/appointmentService";
import vehicleService from "../../../shared/services/vehicleService";
import customerService from "../../../shared/services/customerService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function AppointmentCreate() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [customers, setCustomers] = useState([]);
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
      const [vehicleRes, customerRes] = await Promise.all([
        vehicleService.getAll({ size: 1000 }),
        customerService.getAll({ size: 1000 }),
      ]);
      setVehicles(vehicleRes.data.data || []);
      setCustomers(customerRes.data.data || []);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải danh sách phương tiện hoặc khách hàng.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));

    // Auto-fill logic when vehicle selection changes
    if (name === "vehicleId") {
      const selectedVehicle = vehicles.find((v) => String(v.id) === String(value));
      if (selectedVehicle) {
        // Find owner customer details
        const owner = customers.find((c) => c.id === selectedVehicle.customerId);
        setForm((prev) => ({
          ...prev,
          customerName: owner ? owner.fullName : (selectedVehicle.customerName || ""),
          phone: owner ? owner.phone : "",
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          customerName: "",
          phone: "",
        }));
      }
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.vehicleId) tempErrors.vehicleId = "Vui lòng chọn xe đặt lịch";
    if (!form.appointmentDate) tempErrors.appointmentDate = "Thời gian hẹn là bắt buộc";
    if (!form.customerName.trim()) tempErrors.customerName = "Tên khách hàng là bắt buộc";
    if (!form.phone.trim()) tempErrors.phone = "Số điện thoại là bắt buộc";
    if (!form.serviceRequest.trim()) tempErrors.serviceRequest = "Yêu cầu dịch vụ là bắt buộc";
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
      await appointmentService.create(payload);
      showToast("Thành công", "Đã đặt lịch hẹn sửa chữa thành công.", "success");
      navigate("/admin/appointments");
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể đặt lịch hẹn.", "error");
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
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang chuẩn bị form đặt lịch...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/appointments">Danh sách lịch hẹn</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Tạo lịch hẹn mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div>
              <div className="form-card-title">Tạo lịch hẹn mới</div>
              <div className="form-card-subtitle">Đăng ký lịch hẹn sửa chữa trực tiếp tại quầy hoặc qua điện thoại</div>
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
                  placeholder="Nhập tên khách hàng"
                />

                <FormInput
                  label="Số điện thoại"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  error={errors.phone}
                  required
                  placeholder="Nhập số điện thoại"
                />
              </div>

              <div className="form-grid-2" style={{ gap: "20px" }}>
                <div className="field">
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
                    }}
                  />
                  {errors.appointmentDate && <span className="error-text" style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px" }}>{errors.appointmentDate}</span>}
                </div>

                <SelectInput
                  label="Trạng thái"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  options={statusOptions}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="serviceRequest">Yêu cầu dịch vụ / Triệu chứng lỗi *</label>
                <textarea
                  id="serviceRequest"
                  name="serviceRequest"
                  value={form.serviceRequest}
                  onChange={handleChange}
                  placeholder="Ví dụ: Thay dầu động cơ, sửa phanh kêu, bảo dưỡng định kỳ..."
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
                {errors.serviceRequest && <span className="error-text" style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px" }}>{errors.serviceRequest}</span>}
              </div>

              <div className="field">
                <label htmlFor="note">Ghi chú thêm</label>
                <textarea
                  id="note"
                  name="note"
                  value={form.note}
                  onChange={handleChange}
                  placeholder="Nhập ghi chú hoặc yêu cầu đặc biệt từ khách hàng (nếu có)..."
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
                <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang tạo...</>
              ) : (
                <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Đặt lịch hẹn</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default AppointmentCreate;
