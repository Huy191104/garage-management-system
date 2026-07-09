import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import bannerService from "../../../shared/services/bannerService";
import partService from "../../../shared/services/partService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function BannerEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [form, setForm] = useState({
    title: "",
    imageUrl: "",
    buttonText: "",
    buttonLink: "",
    sortOrder: 0,
    status: "ACTIVE"
  });

  useEffect(() => {
    loadBanner();
  }, []);

  const loadBanner = async () => {
    setLoading(true);
    try {
      const res = await bannerService.getById(id);
      const data = res.data.data;
      setForm({
        title: data.title || "",
        imageUrl: data.imageUrl || "",
        buttonText: data.buttonText || "",
        buttonLink: data.buttonLink || "",
        sortOrder: data.sortOrder || 0,
        status: data.status || "ACTIVE"
      });
      if (data.imageUrl) {
        setImagePreview(data.imageUrl);
      }
    } catch (error) {
      showToast("Lỗi", "Không thể tải thông tin chi tiết banner.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const val = e.target.name === "sortOrder" ? parseInt(e.target.value) || 0 : e.target.value;
    setForm({ ...form, [e.target.name]: val });
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, imageUrl: `assets/images/${file.name}` }));
      if (errors.imageUrl) setErrors((prev) => ({ ...prev, imageUrl: "" }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.title.trim()) tempErrors.title = "Tiêu đề banner là bắt buộc";
    if (!form.imageUrl.trim() && !selectedFile) tempErrors.imageUrl = "Hình ảnh banner là bắt buộc";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      let finalImageUrl = form.imageUrl;
      if (selectedFile) {
        const uploadRes = await partService.uploadImage(selectedFile);
        if (uploadRes.data && uploadRes.data.success) {
          finalImageUrl = "/" + uploadRes.data.data;
        } else {
          throw new Error(uploadRes.data?.message || "Lỗi tải ảnh lên");
        }
      }
      await bannerService.update(id, { ...form, imageUrl: finalImageUrl });
      showToast("Thành công", "Cập nhật banner thành công.", "success");
      navigate("/admin/banners");
    } catch (err) {
      showToast("Lỗi", err.message || err.response?.data?.message || "Không thể cập nhật banner.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const statusOptions = [
    { value: "ACTIVE", label: "Đang hiển thị (Kích hoạt)" },
    { value: "INACTIVE", label: "Ẩn (Tạm ngưng)" }
  ];

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin banner...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/banners">Banners</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa Banner #{id}</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa Banner #{id}</div>
              <div className="form-card-subtitle">Cập nhật thông tin chi tiết slide trình chiếu</div>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <FormInput label="Tiêu đề Banner" name="title" value={form.title} onChange={handleChange} error={errors.title} required placeholder="Ví dụ: Garage uy tín - Dịch vụ chuyên nghiệp" />
              </div>

              <div style={{ gridColumn: "1 / -1" }} className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "8px" }}>Hình ảnh Banner *</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "8px 10px",
                    border: "1.5px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "#fff",
                    outline: "none"
                  }}
                />
                {errors.imageUrl && <span className="field-error" style={{ color: "var(--danger)", fontSize: "12px", marginTop: "4px", display: "block" }}>{errors.imageUrl}</span>}
                {imagePreview && (
                  <div style={{ marginTop: "12px" }}>
                    <span style={{ fontSize: "12px", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Xem trước ảnh:</span>
                    <div style={{ maxWidth: "300px", height: "150px", borderRadius: "var(--radius-md)", overflow: "hidden", border: "1.5px dashed var(--border)", background: "var(--bg-subtle)" }}>
                      <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  </div>
                )}
              </div>

              <FormInput label="Chữ hiển thị trên nút (tùy chọn)" name="buttonText" value={form.buttonText} onChange={handleChange} placeholder="Ví dụ: Đặt lịch ngay" />
              <FormInput label="Đường dẫn liên kết của nút (tùy chọn)" name="buttonLink" value={form.buttonLink} onChange={handleChange} placeholder="Ví dụ: /booking" />

              <FormInput label="Thứ tự hiển thị (Slide số mấy)" type="number" name="sortOrder" value={form.sortOrder} onChange={handleChange} placeholder="Ví dụ: 0, 1, 2" />
              <SelectInput label="Trạng thái" name="status" value={form.status} onChange={handleChange} options={statusOptions} />
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/banners")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang cập nhật...</>
              ) : (
                <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Cập nhật Banner</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default BannerEdit;
