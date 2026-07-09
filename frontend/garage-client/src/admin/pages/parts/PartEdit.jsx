import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import partService from "../../../shared/services/partService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function PartEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ partName: "", unit: "", quantity: 0, importPrice: 0, salePrice: 0, image: "", status: true, vehicleBrandId: "" });
  const [brands, setBrands] = useState([]);
  const [imagePreview, setImagePreview] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const predefinedUnits = ["cái", "bộ", "cặp", "chai", "hộp", "bình"];
  const [selectUnitValue, setSelectUnitValue] = useState("");

  const handleSelectUnitChange = (e) => {
    const val = e.target.value;
    setSelectUnitValue(val);
    if (val && val !== "other") {
      setForm((prev) => ({ ...prev, unit: val }));
      if (errors.unit) setErrors((prev) => ({ ...prev, unit: "" }));
    } else if (val === "other") {
      if (predefinedUnits.includes(form.unit)) {
        setForm((prev) => ({ ...prev, unit: "" }));
      }
    } else {
      setForm((prev) => ({ ...prev, unit: "" }));
    }
  };

  const handleTextInputUnitChange = (e) => {
    const val = e.target.value;
    setForm((prev) => ({ ...prev, unit: val }));
    if (errors.unit) setErrors((prev) => ({ ...prev, unit: "" }));

    if (predefinedUnits.includes(val.toLowerCase().trim())) {
      setSelectUnitValue(val.toLowerCase().trim());
    } else if (val.trim() === "") {
      setSelectUnitValue("");
    } else {
      setSelectUnitValue("other");
    }
  };

  useEffect(() => {
    loadBrands();
    loadData();
  }, []);

  const loadBrands = async () => {
    try {
      const res = await vehicleBrandService.getAll();
      setBrands(res.data.data || []);
    } catch (err) {
      console.error("Không thể tải danh sách hãng xe", err);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await partService.getById(id);
      const data = res.data.data;
      setForm({ partName: data.partName || "", unit: data.unit || "", quantity: data.quantity ?? 0, importPrice: data.importPrice ?? 0, salePrice: data.salePrice ?? 0, image: data.image || "", status: data.status ?? true, vehicleBrandId: data.vehicleBrandId || "" });
      setImagePreview(data.image || "");
      const fetchedUnit = data.unit || "";
      if (predefinedUnits.includes(fetchedUnit.toLowerCase().trim())) {
        setSelectUnitValue(fetchedUnit.toLowerCase().trim());
      } else if (fetchedUnit.trim() === "") {
        setSelectUnitValue("");
      } else {
        setSelectUnitValue("other");
      }
    } catch (err) {
      showToast("Lỗi", "Không thể tải thông số chi tiết phụ tùng.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
      setForm((prev) => ({ ...prev, image: `assets/images/${file.name}` }));
    }
  };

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
      let imagePath = form.image;
      if (selectedFile) {
        const uploadRes = await partService.uploadImage(selectedFile);
        if (uploadRes.data && uploadRes.data.success) {
          imagePath = uploadRes.data.data;
        } else {
          throw new Error(uploadRes.data?.message || "Lỗi tải ảnh lên");
        }
      }
      await partService.update(id, { 
        ...form, 
        image: imagePath,
        quantity: Number(form.quantity), 
        importPrice: Number(form.importPrice), 
        salePrice: Number(form.salePrice),
        vehicleBrandId: form.vehicleBrandId ? Number(form.vehicleBrandId) : null
      });
      showToast("Thành công", "Đã cập nhật kho phụ tùng thành công.", "success");
      navigate("/admin/parts");
    } catch (err) {
      showToast("Lỗi", err.message || err.response?.data?.message || "Không thể cập nhật thông số phụ tùng.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin phụ tùng...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/parts">Kho phụ tùng</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa phụ tùng #{id}</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa thông số phụ tùng</div>
              <div className="form-card-subtitle">Cập nhật hồ sơ kho cho phụ tùng #{id}{form.partName && <span style={{ color: "var(--primary)", fontWeight: 600 }}> — {form.partName}</span>}</div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 12px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "12px", fontWeight: 700, border: "1px solid #fde68a" }}>
                <svg viewBox="0 0 24 24" width="11" height="11" stroke="currentColor" strokeWidth="2.5" fill="none"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                ĐANG CHỈNH SỬA
              </span>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <FormInput label="Tên phụ tùng" name="partName" value={form.partName} onChange={change} error={errors.partName} required placeholder="Ví dụ: Lọc nhớt, Má phanh" />
              <div className="field">
                <label style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)" }}>
                  Đơn vị tính <span className="field-required"> *</span>
                </label>
                <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                  <select
                    value={selectUnitValue}
                    onChange={handleSelectUnitChange}
                    style={{
                      width: "150px",
                      padding: "10px 12px",
                      border: "1.5px solid var(--border)",
                      borderRadius: "var(--radius-md)",
                      backgroundColor: "#fff",
                      outline: "none",
                      fontSize: "14px"
                    }}
                  >
                    <option value="">-- Chọn đơn vị --</option>
                    <option value="cái">Cái</option>
                    <option value="bộ">Bộ</option>
                    <option value="cặp">Cặp</option>
                    <option value="chai">Chai</option>
                    <option value="hộp">Hộp</option>
                    <option value="bình">Bình</option>
                    <option value="other">Tự nhập / Khác...</option>
                  </select>
                  <input
                    type="text"
                    name="unit"
                    value={form.unit}
                    onChange={handleTextInputUnitChange}
                    placeholder="Nhập đơn vị tính (ví dụ: cái, bộ...)"
                    className={`form-control ${errors.unit ? "is-invalid" : ""}`}
                    style={{ flex: 1 }}
                    required
                  />
                </div>
                {errors.unit && (
                  <div className="invalid-feedback" style={{ display: "block", marginTop: "4px" }}>
                    <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    {errors.unit}
                  </div>
                )}
                <span className="field-hint" style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                  Đơn vị đo lường cho phụ tùng này (Chọn sẵn hoặc tự nhập tự do)
                </span>
              </div>
              <FormInput label="Số lượng tồn kho" name="quantity" type="number" value={form.quantity} onChange={change} error={errors.quantity} required />
              <div className="field">
                <label htmlFor="vehicleBrandId" style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)" }}>Hãng xe thích hợp</label>
                <select
                  id="vehicleBrandId"
                  name="vehicleBrandId"
                  value={form.vehicleBrandId}
                  onChange={change}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "8px",
                    padding: "10px 12px",
                    border: "1.5px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "#fff",
                    outline: "none",
                    fontSize: "14px"
                  }}
                >
                  <option value="">-- Tất cả hãng xe (Dùng chung) --</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))}
                </select>
                <span className="field-hint" style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                  Liên kết phụ tùng với hãng xe chuyên dụng
                </span>
              </div>
              <FormInput label="Đơn giá nhập chuẩn (₫)" name="importPrice" type="number" value={form.importPrice} onChange={change} error={errors.importPrice} required />
              <FormInput label="Đơn giá bán chuẩn (₫)" name="salePrice" type="number" value={form.salePrice} onChange={change} error={errors.salePrice} required hint="Nên lớn hơn hoặc bằng giá nhập" />
              <div className="field">
                <label htmlFor="part-image" style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-main)" }}>Hình ảnh phụ tùng</label>
                <input
                  id="part-image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{
                    display: "block",
                    width: "100%",
                    marginTop: "8px",
                    padding: "8px 10px",
                    border: "1.5px solid var(--border)",
                    borderRadius: "var(--radius-md)",
                    backgroundColor: "#fff",
                    outline: "none"
                  }}
                />
                <span className="field-hint" style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                  Chọn hình ảnh từ thiết bị của bạn
                </span>
                {imagePreview && (
                  <div style={{ marginTop: "12px" }}>
                    <img
                      src={imagePreview.startsWith("blob:") || imagePreview.startsWith("/") ? imagePreview : "/" + imagePreview}
                      alt="Preview"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='2' ry='2'%3E%3C/rect%3E%3Ccircle cx='8.5' cy='8.5' r='1.5'%3E%3C/circle%3E%3Cpolyline points='21 15 16 10 5 21'%3E%3C/polyline%3E%3C/svg%3E";
                      }}
                      style={{
                        maxWidth: "120px",
                        maxHeight: "120px",
                        borderRadius: "var(--radius-sm)",
                        border: "1.5px solid var(--border)"
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/parts")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang cập nhật...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Cập nhật phụ tùng</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default PartEdit;