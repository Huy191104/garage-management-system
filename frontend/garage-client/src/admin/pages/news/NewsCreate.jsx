import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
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

function generateSlug(str) {
  return (str || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function NewsCreate() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [form, setForm] = useState({
    title: "",
    slug: "",
    content: "",
    image: "",
    status: "INACTIVE",
    categoryId: "",
    authorId: null,
    _slugManuallyEdited: false,
  });

  useEffect(() => {
    newsCategoryService.getAll()
      .then(res => setCategories(res.data.data || []))
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === "title" && !prev._slugManuallyEdited) {
        updated.slug = generateSlug(value);
      }
      return updated;
    });
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleSlugChange = (e) => {
    setForm(prev => ({ ...prev, slug: e.target.value, _slugManuallyEdited: true }));
  };

  const handleContentChange = (value) => {
    setForm(prev => ({ ...prev, content: value }));
  };

  const handleFileChange = async (e) => {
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
      const { _slugManuallyEdited, ...payload } = form;
      await newsService.create({
        ...payload,
        image: finalImage,
        categoryId: payload.categoryId ? Number(payload.categoryId) : null,
      });
      showToast("Thành công", "Đã đăng bài viết mới.", "success");
      navigate("/admin/news");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể lưu bài viết.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/news">Tin tức</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Thêm bài viết mới</span>
      </div>

      <form onSubmit={submit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "24px", alignItems: "start" }}>

          {/* Main Content */}
          <div className="form-card">
            <div className="form-card-header">
              <div className="form-card-header-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z"/>
                  <line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/>
                </svg>
              </div>
              <div>
                <div className="form-card-title">Thêm bài viết mới</div>
                <div className="form-card-subtitle">Soạn thảo nội dung bài viết tin tức</div>
              </div>
            </div>

            <div className="form-card-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {/* Title */}
                <div className="field">
                  <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>
                    Tiêu đề bài viết <span style={{ color: "var(--danger)" }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Nhập tiêu đề bài viết..."
                    style={{ width: "100%", padding: "10px 14px", border: `1.5px solid ${errors.title ? "var(--danger)" : "var(--border)"}`, borderRadius: "var(--radius-md)", fontSize: "15px", fontWeight: 600, outline: "none", boxSizing: "border-box" }}
                  />
                  {errors.title && <span style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.title}</span>}
                </div>

                {/* Slug */}
                <div className="field">
                  <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "6px" }}>
                    Slug <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 400 }}>— tự động tạo từ tiêu đề</span>
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={handleSlugChange}
                    placeholder="tieu-de-bai-viet"
                    style={{ width: "100%", padding: "10px 14px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", fontFamily: "monospace", fontSize: "13px", outline: "none", boxSizing: "border-box", color: "var(--text-muted)" }}
                  />
                </div>

                {/* Rich Text Editor */}
                <div className="field">
                  <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "8px" }}>Nội dung bài viết</label>
                  <div style={{ border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                    <ReactQuill
                      value={form.content}
                      onChange={handleContentChange}
                      modules={QUILL_MODULES}
                      formats={QUILL_FORMATS}
                      placeholder="Nhập nội dung bài viết tại đây..."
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
                  : <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Đăng bài viết</>
                }
              </button>
            </div>
          </div>

          {/* Sidebar Settings */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Status */}
            <div className="form-card">
              <div style={{ padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)", marginBottom: "14px" }}>Trạng thái bài viết</div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {[{ val: "ACTIVE", label: "✅ Hiển thị", desc: "Bài viết sẽ xuất hiện trên trang người dùng" }, { val: "INACTIVE", label: "🔒 Ẩn", desc: "Chỉ quản trị viên mới thấy" }].map(opt => (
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

            {/* Category */}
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
                <div style={{ marginTop: "8px", fontSize: "12px", color: "var(--text-muted)" }}>
                  <Link to="/admin/news-categories/create" target="_blank" style={{ color: "var(--primary)" }}>+ Tạo danh mục mới</Link>
                </div>
              </div>
            </div>

            {/* Thumbnail */}
            <div className="form-card">
              <div style={{ padding: "20px" }}>
                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-main)", marginBottom: "12px" }}>Ảnh đại diện</div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ width: "100%", padding: "8px 10px", border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", fontSize: "13px", boxSizing: "border-box" }}
                />
                {imagePreview && (
                  <div style={{ marginTop: "12px", borderRadius: "8px", overflow: "hidden", border: "1.5px dashed var(--border)" }}>
                    <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "160px", objectFit: "cover", display: "block" }} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default NewsCreate;
