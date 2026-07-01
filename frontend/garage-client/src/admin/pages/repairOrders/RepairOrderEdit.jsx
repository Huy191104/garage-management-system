import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import repairOrderService from "../../../shared/services/repairOrderService";
import vehicleService from "../../../shared/services/vehicleService";
import userService from "../../../shared/services/userService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function RepairOrderEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [form, setForm] = useState({
    vehicleId: "",
    staffId: "",
    createdDate: "",
    expectedDate: "",
    status: "",
    note: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [orderRes, vehicleRes, userRes] = await Promise.all([
        repairOrderService.getById(id),
        vehicleService.getAll(),
        userService.getAll(),
      ]);

      const orderData = orderRes.data.data;
      // Convert datetime strings to match HTML datetime-local value template (YYYY-MM-DDTHH:MM)
      const formatDateTimeLocal = (dateStr) => {
        if (!dateStr) return "";
        const d = new Date(dateStr);
        const pad = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      };

      setForm({
        vehicleId: orderData.vehicleId || "",
        staffId: orderData.staffId || "",
        createdDate: formatDateTimeLocal(orderData.createdDate),
        expectedDate: formatDateTimeLocal(orderData.expectedDate),
        status: orderData.status || "",
        note: orderData.note || "",
      });

      setVehicles(vehicleRes.data.data || []);
      setUsers((userRes.data.data || []).filter((u) => u.role === "TECHNICIAN"));
    } catch (err) {
      showToast("Lỗi", "Không thể tải thông tin chi tiết cấu hình phiếu sửa chữa.", "error");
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
      });
      showToast("Thành công", "Đã cập nhật phiếu sửa chữa thành công.", "success");
      navigate("/admin/repair-orders");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật phiếu sửa chữa.", "error");
    } finally {
      setSubmitting(false);
    }
  };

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
        <span className="breadcrumb-current">Chỉnh sửa phiếu sửa chữa</span>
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
                <span className="form-card-title">Chỉnh sửa phiếu sửa chữa</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "11px", fontWeight: 700, border: "1px solid rgba(245, 158, 11, 0.2)" }}>ĐANG CHỈNH SỬA</span>
              </div>
              <div className="form-card-subtitle">Chỉnh sửa lịch hẹn, trạng thái, ghi chú hoặc kỹ thuật viên phụ trách</div>
            </div>
          </div>

          {/* Form Body */}
          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <SelectInput
                label="Xe sửa chữa"
                name="vehicleId"
                value={form.vehicleId}
                onChange={change}
                options={vehicleOptions}
                error={errors.vehicleId}
                required
                placeholder="Chọn xe"
              />

              <SelectInput
                label="Kỹ thuật viên phụ trách"
                name="staffId"
                value={form.staffId}
                onChange={change}
                options={staffOptions}
                error={errors.staffId}
                required
                placeholder="Chọn kỹ thuật viên"
              />

              <FormInput
                label="Ngày lập phiếu"
                name="createdDate"
                type="datetime-local"
                value={form.createdDate}
                onChange={change}
                error={errors.createdDate}
                required
              />

              <FormInput
                label="Ngày hẹn trả xe"
                name="expectedDate"
                type="datetime-local"
                value={form.expectedDate}
                onChange={change}
                error={errors.expectedDate}
                required
              />

              <SelectInput
                label="Trạng thái hiện tại"
                name="status"
                value={form.status}
                onChange={change}
                options={statusOptions}
                placeholder="Chọn trạng thái"
              />

              <div style={{ gridColumn: "1 / -1" }}>
                <div className="field">
                  <label htmlFor="note">Ghi chú đặc biệt / Triệu chứng lỗi</label>
                  <textarea
                    id="note"
                    name="note"
                    value={form.note}
                    onChange={change}
                    placeholder="Mô tả sự cố của xe, yêu cầu của khách hàng..."
                    rows={3}
                    style={{
                      border: "1.5px solid var(--border)",
                      borderRadius: "var(--radius-md)",
                      padding: "10px 14px",
                      fontFamily: "inherit",
                      fontSize: "14px",
                      outline: "none",
                      resize: "vertical",
                      transition: "all 0.2s"
                    }}
                  />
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
    </div>
  );
}

export default RepairOrderEdit;