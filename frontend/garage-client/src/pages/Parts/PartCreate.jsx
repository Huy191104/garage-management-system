import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import partService from "../../services/partService";
import FormInput from "../../components/common/FormInput";
import { useToast } from "../../components/common/Toast";

function PartCreate() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ partName: "", unit: "", quantity: 0, importPrice: 0, salePrice: 0, image: "", status: true });

  const change = (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm({ ...form, [e.target.name]: val });
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.partName.trim()) tempErrors.partName = "Tên phụ tùng là bắt buộc";
    if (!form.unit.trim()) tempErrors.unit = "Đơn vị tính là bắt buộc";
    if (form.quantity < 0) tempErrors.quantity = "Số lượng không thể âm";
    if (form.importPrice < 0) tempErrors.importPrice = "Giá nhập không thể âm";
    if (form.salePrice < 0) tempErrors.salePrice = "Giá bán không thể âm";
    else if (Number(form.salePrice) < Number(form.importPrice)) tempErrors.salePrice = "Giá bán phải lớn hơn hoặc bằng giá nhập";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await partService.create({ ...form, quantity: Number(form.quantity), importPrice: Number(form.importPrice), salePrice: Number(form.salePrice) });
      showToast("Thành công", "Đã thêm phụ tùng vào kho.", "success");
      navigate("/parts");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể thêm phụ tùng.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/parts">Kho phụ tùng</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Thêm phụ tùng mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            </div>
            <div>
              <div className="form-card-title">Thêm phụ tùng mới</div>
              <div className="form-card-subtitle">Đăng ký một phụ tùng mới vào danh mục kho</div>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <FormInput label="Tên phụ tùng" name="partName" value={form.partName} onChange={change} error={errors.partName} required placeholder="Ví dụ: Lọc nhớt, Má phanh, Bugi" />
              <FormInput label="Đơn vị tính" name="unit" value={form.unit} onChange={change} error={errors.unit} required placeholder="Ví dụ: Cái, Bộ, Hộp" hint="Đơn vị đo lường cho phụ tùng này" />
              <FormInput label="Số lượng tồn kho ban đầu" name="quantity" type="number" value={form.quantity} onChange={change} error={errors.quantity} required />
              <FormInput label="Đơn giá nhập chuẩn (₫)" name="importPrice" type="number" value={form.importPrice} onChange={change} error={errors.importPrice} required />
              <FormInput label="Đơn giá bán chuẩn (₫)" name="salePrice" type="number" value={form.salePrice} onChange={change} error={errors.salePrice} required hint="Nên lớn hơn hoặc bằng giá nhập" />
              <FormInput label="Đường dẫn hình ảnh phụ tùng" name="image" value={form.image} onChange={change} placeholder="Đường dẫn hình ảnh (không bắt buộc)..." hint="Liên kết đến hình ảnh sản phẩm" />
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "14px 16px", background: "var(--bg-subtle)", borderRadius: "var(--radius-md)", border: "1.5px solid var(--border)" }}>
                  <input id="part-status" type="checkbox" name="status" checked={form.status} onChange={change} style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "var(--primary)" }} />
                  <label htmlFor="part-status" style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", cursor: "pointer" }}>
                    Hoạt động — Có thể sử dụng cho phiếu sửa chữa
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/parts")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang lưu...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu phụ tùng</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default PartCreate;