import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import vehicleService from "../../../shared/services/vehicleService";
import customerService from "../../../shared/services/customerService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function VehicleCreate() {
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
      const [customerRes, brandRes] = await Promise.all([customerService.getAll(), vehicleBrandService.getAll()]);
      setCustomers(customerRes.data.data || []);
      setBrands(brandRes.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải cấu hình dữ liệu.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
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
      await vehicleService.create({ ...form, brandId: Number(form.brandId), customerId: Number(form.customerId), year: Number(form.year) });
      showToast("Thành công", "Đăng ký xe thành công.", "success");
      navigate("/admin/vehicles");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể đăng ký xe.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const brandOptions = brands.map((b) => ({ value: b.id, label: b.name }));
  const customerOptions = customers.map((c) => ({ value: c.id, label: c.fullName }));

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải tùy chọn trang...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/vehicles">Danh sách xe</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Đăng ký xe</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
            </div>
            <div>
              <div className="form-card-title">Đăng ký xe mới</div>
              <div className="form-card-subtitle">Điền thông số xe và chỉ định chủ xe</div>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <FormInput label="Biển số xe" name="licensePlate" value={form.licensePlate} onChange={handleChange} error={errors.licensePlate} required placeholder="Ví dụ: 29A-123.45" hint="Biển số xe đăng ký chính thức" />
              <FormInput label="Mẫu xe (Model)" name="model" value={form.model} onChange={handleChange} error={errors.model} required placeholder="Ví dụ: Camry, Civic, CX-5" />
              <SelectInput label="Hãng xe" name="brandId" value={form.brandId} onChange={handleChange} options={brandOptions} error={errors.brandId} required placeholder="Chọn hãng xe" />
              <SelectInput label="Chủ sở hữu / Khách hàng" name="customerId" value={form.customerId} onChange={handleChange} options={customerOptions} error={errors.customerId} required placeholder="Chọn chủ sở hữu" />
              <FormInput label="Năm sản xuất" name="year" type="number" value={form.year} onChange={handleChange} error={errors.year} required placeholder={`Ví dụ: ${new Date().getFullYear()}`} />
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/vehicles")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang lưu...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu thông tin xe</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default VehicleCreate;