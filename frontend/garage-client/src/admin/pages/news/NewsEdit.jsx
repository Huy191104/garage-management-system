import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import newsService from "../../../shared/services/newsService";
import newsCategoryService from "../../../shared/services/newsCategoryService";
import partService from "../../../shared/services/partService";
import { useToast } from "../../../shared/components/common/Toast";

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ indent: "-1" }, { indent: "+1" }],
    ["blockquote", "code-block"],
    ["link", "image"],
    [{ color: [] }, { background: [] }],
    ["clean"],
  ],
};

const QUILL_FORMATS = [
  "header", "bold", "italic", "underline", "strike",
  "list", "indent", "blockquote", "code-block",
  "link", "image", "color", "background",
];

function NewsEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [form, setForm] = useState({
    title: "", slug: "", content: "", image: "",
    status: "INACTIVE", categoryId: "", authorId: null,
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [newsRes, catRes] = await Promise.all([
          newsService.getById(id),
          newsCategoryService.getAll(),
        ]);
        const data = newsRes.data.data;
        setCategories(catRes.data.data || []);
        setForm({
          title: data.title || "",
          slug: data.slug || "",
          content: data.content || "",
          image: data.image || "",
          status: data.status || "INACTIVE",
          categoryId: data.categoryId ? String(data.categoryId) : "",
          authorId: data.authorId || null,
        });
        if (data.image) setImagePreview(data.image);
      } catch {
        showToast("Lỗi", "Không thể tải bài viết.", "error");
        navigate("/admin/news");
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

  const handleContentChange = (value) => {
    setForm(prev => ({ ...prev, content: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setImagePreview(URL.createObjectURL(file));
    setForm(prev => ({ ...prev, image: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = "Tiêu đề bài viết là bắt buộc";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      let finalImage = form.image;
      if (selectedFile) {
        const uploadRes = await partService.uploadImage(selectedFile);
        if (uploadRes.data?.success) {
          finalImage = "/" + uploadRes.data.data;
        }
      }
      await newsService.update(id, {
        ...form,
        image: finalImage,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
      });
      showToast("Thành công", "Đã cập nhật bài viết.", "success");
      navigate("/admin/news");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật bài viết.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>Đang tải bài viết...</div>;

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/news">Tin tức</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa bài viết</span>
      </div>

      <form onSubmit={submit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "24px", alignItems: "start" }}>

          {/* Main Content */}
          <div className="form-card">
            <div className="form-card-header">
              <div className="form-card-header-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
              </div>
              <div>
                <div className="form-card-title">Chỉnh sửa bài viết</div>
                <div className="form-card-subtitle">Cập nhật nội dung bài viết tin tức</div>
              </div>
            </div>

            <div className="form-card-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <div className="field">
                  <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>
                    Tiêu đề bài viết <span style={{ color: "var(--danger)" }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    style={{ width: "100%", padding: "10px 14px", border: `1.5px solid ${errors.title ? "var(--danger)" : "var(--border)"}`, borderRadius: "var(--radius-md)", fontSize: "15px", fontWeight: 600, outline: "none", boxSizing: "border-box" }}
                  />
                  {errors.title && <span style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.title}</span>}
                </div>

                <div className="field">
                  <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>Slug</label>
                  <input
                    type="text"
                    name="slug"
                    value={form.slug}
                    onChange={handleChange}
                    style={{ width: "100%", padding: "10px 14px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", fontFamily: "monospace", fontSize: "13px", outline: "none", boxSizing: "border-box", color: "var(--text-muted)" }}
                  />
                </div>

                <div className="field">
                  <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "8px" }}>Nội dung bài viết</label>
                  <div style={{ border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                    <ReactQuill
                      value={form.content}
                      onChange={handleContentChange}
                      modules={QUILL_MODULES}
                      formats={QUILL_FORMATS}
                      placeholder="Nhập nội dung bài viết..."
                      style={{ minHeight: "320px" }}
                      theme="snow"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="form-card-footer">
              <button type="button" className="btn-secondary" onClick={() => navigate("/admin/news")} disabled={submitting}>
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

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="form-card">
              <div style={{ padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)", marginBottom: "14px" }}>Trạng thái bài viết</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {[{ val: "ACTIVE", label: "✅ Hiển thị", desc: "Xuất hiện trên trang người dùng" }, { val: "INACTIVE", label: "🔒 Ẩn", desc: "Chỉ quản trị viên mới thấy" }].map(opt => (
                    <label key={opt.val} style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer", padding: "10px 12px", borderRadius: "8px", border: `1.5px solid ${form.status === opt.val ? "var(--primary)" : "var(--border)"}`, background: form.status === opt.val ? "var(--primary-light)" : "transparent", transition: "all 0.15s" }}>
                      <input type="radio" name="status" value={opt.val} checked={form.status === opt.val} onChange={handleChange} style={{ marginTop: "2px" }} />
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 600 }}>{opt.label}</div>
                        <div style={{ fontSize: "11.5px", color: "var(--text-muted)" }}>{opt.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-card">
              <div style={{ padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)", marginBottom: "12px" }}>Danh mục</div>
                <select
                  name="categoryId"
                  value={form.categoryId}
                  onChange={handleChange}
                  style={{ width: "100%", padding: "10px 12px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-input, #fff)", color: "var(--text-main)", fontSize: "13px", outline: "none" }}
                >
                  <option value="">— Chưa phân loại —</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="form-card">
              <div style={{ padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)", marginBottom: "12px" }}>Ảnh đại diện</div>
                {imagePreview && (
                  <div style={{ marginBottom: "12px", borderRadius: "8px", overflow: "hidden", border: "1.5px solid var(--border)" }}>
                    <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "160px", objectFit: "cover", display: "block" }} />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", fontSize: "13px", boxSizing: "border-box" }}
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default NewsEdit;
