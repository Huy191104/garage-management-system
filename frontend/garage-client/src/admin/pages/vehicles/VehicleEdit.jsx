import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import vehicleService from "../../../shared/services/vehicleService";
import customerService from "../../../shared/services/customerService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function VehicleEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ licensePlate: "", brandId: "", model: "", year: "", customerId: "" });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [vehicleRes, customerRes, brandRes] = await Promise.all([vehicleService.getById(id), customerService.getAll(), vehicleBrandService.getAll()]);
      const vehicle = vehicleRes.data.data;
      setForm({ licensePlate: vehicle.licensePlate || "", model: vehicle.model || "", year: vehicle.year || "", brandId: vehicle.brandId || "", customerId: vehicle.customerId || "" });
      setCustomers(customerRes.data.data || []);
      setBrands(brandRes.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải cấu hình thông tin xe.", "error");
    } finally {
      setLoading(false);
    }
  };

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.licensePlate.trim()) tempErrors.licensePlate = "Biển số xe là bắt buộc";
    if (!form.brandId) tempErrors.brandId = "Vui lòng chọn hãng xe";
    if (!form.customerId) tempErrors.customerId = "Vui lòng chọn chủ xe";
    if (!form.model.trim()) tempErrors.model = "Mẫu xe là bắt buộc";
    if (!form.year) tempErrors.year = "Năm sản xuất là bắt buộc";
    else if (Number(form.year) < 1900 || Number(form.year) > new Date().getFullYear() + 1) tempErrors.year = "Vui lòng nhập năm sản xuất hợp lệ";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await vehicleService.update(id, { ...form, brandId: Number(form.brandId), customerId: Number(form.customerId), year: Number(form.year) });
      showToast("Thành công", "Đã cập nhật thông tin xe thành công.", "success");
      navigate("/admin/vehicles");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật thông tin xe.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const brandOptions = brands.map((b) => ({ value: b.id, label: b.name }));
  const customerOptions = customers.map((c) => ({ value: c.id, label: c.fullName }));

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin xe...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/vehicles">Danh sách xe</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <Link className="breadcrumb-link" to={`/admin/vehicles/${id}`}>Xe #{id}</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa thông tin xe</div>
              <div className="form-card-subtitle">Cập nhật thông số cho xe #{id}{form.licensePlate && <span style={{ color: "var(--primary)", fontWeight: 600 }}> — {form.licensePlate}</span>}</div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "12px", fontWeight: 700, border: "1px solid #fde68a" }}>
                <svg viewBox="0 0 24 24" width="11" height="11" stroke="currentColor" strokeWidth="2.5" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                ĐANG CHỈNH SỬA
              </span>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <FormInput label="Biển số xe" name="licensePlate" value={form.licensePlate} onChange={change} error={errors.licensePlate} required placeholder="Ví dụ: 29A-123.45" />
              <FormInput label="Mẫu xe (Model)" name="model" value={form.model} onChange={change} error={errors.model} required placeholder="Ví dụ: Camry, Civic, CX-5" />
              <SelectInput label="Hãng xe" name="brandId" value={form.brandId} onChange={change} options={brandOptions} error={errors.brandId} required placeholder="Chọn hãng xe" />
              <SelectInput label="Chủ sở hữu / Khách hàng" name="customerId" value={form.customerId} onChange={change} options={customerOptions} error={errors.customerId} required placeholder="Chọn chủ sở hữu" />
              <FormInput label="Năm sản xuất" name="year" type="number" value={form.year} onChange={change} error={errors.year} required placeholder="Ví dụ: 2022" />
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate(`/admin/vehicles/${id}`)} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang cập nhật...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Cập nhật thông tin xe</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default VehicleEdit;