import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import newsCategoryService from "../../../shared/services/newsCategoryService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function NewsCategoryCreate() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", description: "", slug: "" });

  const generateSlug = (str) =>
    str.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d").replace(/Đ/g, "D")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === "name" && !prev._slugManuallyEdited) {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleSlugChange = (e) => {
    setForm(prev => ({ ...prev, slug: e.target.value, _slugManuallyEdited: true }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Tên danh mục là bắt buộc";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const { _slugManuallyEdited, ...payload } = form;
      await newsCategoryService.create(payload);
      showToast("Thành công", "Đã thêm danh mục tin tức.", "success");
      navigate("/admin/news-categories");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể lưu danh mục.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/news-categories">Danh mục Tin tức</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Thêm danh mục mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/>
                <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
              </svg>
            </div>
            <div>
              <div className="form-card-title">Thêm danh mục Tin tức</div>
              <div className="form-card-subtitle">Tạo danh mục mới để phân loại bài viết</div>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <FormInput
                label="Tên danh mục"
                name="name"
                value={form.name}
                onChange={handleChange}
                error={errors.name}
                required
                placeholder="Ví dụ: Tin tức kỹ thuật, Khuyến mãi, Hướng dẫn sử dụng"
              />

              <div className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>
                  Slug (URL thân thiện)
                  <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 400, marginLeft: "8px" }}>— tự động tạo từ tên</span>
                </label>
                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleSlugChange}
                  placeholder="vi-du-danh-muc-tin-tuc"
                  style={{ width: "100%", padding: "10px 14px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", fontFamily: "monospace", fontSize: "13px", outline: "none", boxSizing: "border-box" }}
                />
              </div>

              <div className="field">
                <label htmlFor="description" style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>Mô tả danh mục</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Mô tả ngắn gọn về các bài viết trong danh mục này..."
                  rows={3}
                  style={{ width: "100%", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px 14px", fontFamily: "inherit", fontSize: "14px", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/news-categories")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang lưu...</>
                : <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu danh mục</>
              }
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default NewsCategoryCreate;
