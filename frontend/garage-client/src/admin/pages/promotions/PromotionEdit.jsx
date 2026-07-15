import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import promotionService from "../../../shared/services/promotionService";
import partService from "../../../shared/services/partService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function PromotionEdit() {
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
    description: "",
    discountPercentage: 10,
    imageUrl: "",
    startDate: "",
    endDate: "",
    status: "ACTIVE",
    code: ""
  });

  useEffect(() => {
    loadPromotion();
  }, []);

  const loadPromotion = async () => {
    setLoading(true);
    try {
      const res = await promotionService.getById(id);
      const data = res.data.data;
      setForm({
        title: data.title || "",
        description: data.description || "",
        discountPercentage: data.discountPercentage || 0,
        imageUrl: data.imageUrl || "",
        startDate: data.startDate || "",
        endDate: data.endDate || "",
        status: data.status || "ACTIVE",
        code: data.code || ""
      });
      if (data.imageUrl) {
        setImagePreview(data.imageUrl);
      }
    } catch (error) {
      showToast("Lỗi", "Không thể tải thông tin khuyến mãi.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const name = e.target.name;
    const val = name === "discountPercentage" ? parseFloat(e.target.value) || 0 : e.target.value;
    setForm({ ...form, [name]: val });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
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
    if (!form.title.trim()) tempErrors.title = "Tên chương trình khuyến mãi là bắt buộc";
    if (!form.code || !form.code.trim()) tempErrors.code = "Mã khuyến mãi (Code) là bắt buộc";
    if (form.discountPercentage <= 0 || form.discountPercentage > 100) {
      tempErrors.discountPercentage = "Phần trăm giảm giá phải từ 1% đến 100%";
    }
    if (!form.startDate) tempErrors.startDate = "Ngày bắt đầu là bắt buộc";
    if (!form.endDate) tempErrors.endDate = "Ngày kết thúc là bắt buộc";
    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      tempErrors.endDate = "Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu";
    }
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
      await promotionService.update(id, { ...form, imageUrl: finalImageUrl });
      showToast("Thành công", "Cập nhật chương trình khuyến mãi thành công.", "success");
      navigate("/admin/promotions");
    } catch (err) {
      showToast("Lỗi", err.message || err.response?.data?.message || "Không thể cập nhật chương trình khuyến mãi.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin khuyến mãi...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/promotions">Khuyến mãi</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa Khuyến mãi #{id}</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa Khuyến mãi #{id}</div>
              <div className="form-card-subtitle">Cập nhật thông tin chi tiết chương trình ưu đãi</div>
            </div>
          </div>

          <div className="form-card-body">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <FormInput label="Tên chương trình khuyến mãi" name="title" value={form.title} onChange={handleChange} error={errors.title} required placeholder="Ví dụ: Ưu đãi mùa hè - Giảm 20% thay dầu nhớt động cơ" />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <FormInput label="Mã khuyến mãi (Code)" name="code" value={form.code} onChange={handleChange} error={errors.code} required placeholder="Ví dụ: SUMMER20, KM15, UUDAI30" />
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <FormInput label="Phần trăm giảm giá (%)" type="number" name="discountPercentage" value={form.discountPercentage} onChange={handleChange} error={errors.discountPercentage} required placeholder="Ví dụ: 10, 15, 20" min="1" max="100" />
              </div>

              <FormInput label="Ngày bắt đầu áp dụng" type="date" name="startDate" value={form.startDate} onChange={handleChange} error={errors.startDate} required />
              <FormInput label="Ngày kết thúc áp dụng" type="date" name="endDate" value={form.endDate} onChange={handleChange} error={errors.endDate} required />

              <div style={{ gridColumn: "1 / -1" }} className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)", display: "block", marginBottom: "8px" }}>Hình ảnh minh họa *</label>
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

              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="description">Mô tả chi tiết chương trình khuyến mãi</label>
                <textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="Nhập chi tiết thể lệ chương trình, điều kiện áp dụng..." rows={4} style={{ border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px 14px", fontFamily: "inherit", fontSize: "14px", outline: "none", resize: "vertical", transition: "all 0.2s" }} />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/promotions")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang cập nhật...</>
              ) : (
                <><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Cập nhật Khuyến mãi</>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default PromotionEdit;
