import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import newsCategoryService from "../../../shared/services/newsCategoryService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function NewsCategoryEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", description: "", slug: "" });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await newsCategoryService.getById(id);
        const data = res.data.data;
        setForm({ name: data.name || "", description: data.description || "", slug: data.slug || "" });
      } catch {
        showToast("Lỗi", "Không thể tải thông tin danh mục.", "error");
        navigate("/admin/news-categories");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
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
      await newsCategoryService.update(id, form);
      showToast("Thành công", "Đã cập nhật danh mục tin tức.", "success");
      navigate("/admin/news-categories");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật danh mục.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>Đang tải...</div>;

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/news-categories">Danh mục Tin tức</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa danh mục</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa Danh mục</div>
              <div className="form-card-subtitle">Cập nhật thông tin danh mục tin tức</div>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <FormInput label="Tên danh mục" name="name" value={form.name} onChange={handleChange} error={errors.name} required placeholder="Tên danh mục tin tức" />

              <div className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>Slug</label>
                <input
                  type="text"
                  name="slug"
                  value={form.slug}
                  onChange={handleChange}
                  placeholder="slug-danh-muc"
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
                : <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Lưu thay đổi</>
              }
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default NewsCategoryEdit;
