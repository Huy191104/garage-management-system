import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import partService from "../../../shared/services/partService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function VehicleBrandEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [form, setForm] = useState({ name: "", description: "", imageUrl: "" });

  useEffect(() => { loadBrand(); }, []);

  const loadBrand = async () => {
    setLoading(true);
    try {
      const res = await vehicleBrandService.getById(id);
      const data = res.data.data;
      setForm({ name: data.name || "", description: data.description || "", imageUrl: data.imageUrl || "" });
      if (data.imageUrl) {
        setImagePreview(data.imageUrl);
      }
    } catch (error) {
      showToast("Lỗi", "Không thể tải thông tin chi tiết cấu hình hãng xe.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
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
    if (!form.name.trim()) tempErrors.name = "Tên hãng xe là bắt buộc";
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
      await vehicleBrandService.update(id, { ...form, imageUrl: finalImageUrl });
      showToast("Thành công", "Cập nhật cấu hình hãng xe thành công.", "success");
      navigate("/admin/vehicle-brands");
    } catch (err) {
      showToast("Lỗi", err.message || err.response?.data?.message || "Không thể cập nhật cấu hình hãng xe.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin hãng xe...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/vehicle-brands">Hãng xe</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <Link className="breadcrumb-link" to={`/admin/vehicle-brands/${id}`}>Hãng xe #${id}</Link>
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
              <div className="form-card-title">Chỉnh sửa hãng xe</div>
              <div className="form-card-subtitle">Cập nhật cấu hình cho hãng xe #{id}{form.name && <span style={{ color: "var(--primary)", fontWeight: 600 }}> — {form.name}</span>}</div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "12px", fontWeight: 700, border: "1px solid #fde68a" }}>
                <svg viewBox="0 0 24 24" width="11" height="11" stroke="currentColor" strokeWidth="2.5" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                ĐANG CHỈNH SỬA
              </span>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <FormInput label="Tên hãng xe" name="name" value={form.name} onChange={handleChange} error={errors.name} required placeholder="Ví dụ: Toyota, Honda, Hyundai, BMW" />
              
              <div className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "8px" }}>Hình ảnh logo hãng xe</label>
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
                    <span style={{ fontSize: "12px", color: "var(--text-muted)", display: "block", marginBottom: "4px" }}>Xem trước logo:</span>
                    <div style={{ maxWidth: "120px", maxHeight: "120px", borderRadius: "var(--radius-md)", overflow: "hidden", border: "1.5px dashed var(--border)", background: "var(--bg-subtle)", display: "flex", alignItems: "center", justifyContent: "center", padding: "4px" }}>
                      <img src={imagePreview} alt="Preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    </div>
                  </div>
                )}
              </div>

              <div className="field">
                <label htmlFor="description">Mô tả hãng xe</label>
                <textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="Nhập mô tả chi tiết về hãng xe (nếu có)..." rows={4} style={{ border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px 14px", fontFamily: "inherit", fontSize: "14px", outline: "none", resize: "vertical", transition: "all 0.2s" }} />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate(`/admin/vehicle-brands/${id}`)} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang cập nhật...</>
              ) : (
                <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Cập nhật hãng xe</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default VehicleBrandEdit;