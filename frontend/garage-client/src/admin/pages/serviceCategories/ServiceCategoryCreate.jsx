import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import serviceCategoryService from "../../../shared/services/serviceCategoryService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function ServiceCategoryCreate() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", description: "" });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.name.trim()) tempErrors.name = "Tên danh mục là bắt buộc";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await serviceCategoryService.create(form);
      showToast("Thành công", "Đã tạo danh mục dịch vụ thành công.", "success");
      navigate("/admin/service-categories");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể lưu danh mục dịch vụ.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/service-categories">Danh mục dịch vụ</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Thêm danh mục mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
            </div>
            <div>
              <div className="form-card-title">Thêm danh mục dịch vụ</div>
              <div className="form-card-subtitle">Phân loại các dịch vụ sửa chữa theo nhóm công việc chuyên môn</div>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <FormInput label="Tên danh mục" name="name" value={form.name} onChange={handleChange} error={errors.name} required placeholder="Ví dụ: Bảo dưỡng, Gầm máy, Hệ thống phanh" />
              <div className="field">
                <label htmlFor="description">Mô tả danh mục</label>
                <textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="Nhập mô tả chi tiết về danh mục (nếu có)..." rows={4} style={{ border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px 14px", fontFamily: "inherit", fontSize: "14px", outline: "none", resize: "vertical", transition: "all 0.2s" }} />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/service-categories")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang lưu...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu danh mục</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default ServiceCategoryCreate;