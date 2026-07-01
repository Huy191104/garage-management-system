import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import repairServiceService from "../../../shared/services/repairServiceService";
import serviceCategoryService from "../../../shared/services/serviceCategoryService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function RepairServiceEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [form, setForm] = useState({ categoryId: "", serviceName: "", price: "", description: "" });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [serviceRes, categoryRes] = await Promise.all([repairServiceService.getById(id), serviceCategoryService.getAll()]);
      const data = serviceRes.data.data;
      setForm({ categoryId: data.categoryId || "", serviceName: data.serviceName || "", price: data.price || "", description: data.description || "" });
      setCategories(categoryRes.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải cấu hình thông tin chi tiết dịch vụ.", "error");
    } finally {
      setLoading(false);
    }
  };

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.categoryId) tempErrors.categoryId = "Vui lòng chọn danh mục dịch vụ";
    if (!form.serviceName.trim()) tempErrors.serviceName = "Tên dịch vụ là bắt buộc";
    if (!form.price) tempErrors.price = "Đơn giá chuẩn là bắt buộc";
    else if (Number(form.price) <= 0) tempErrors.price = "Đơn giá phải lớn hơn 0";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await repairServiceService.update(id, { ...form, categoryId: Number(form.categoryId), price: Number(form.price) });
      showToast("Thành công", "Đã cập nhật dịch vụ sửa chữa thành công.", "success");
      navigate("/admin/repair-services");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật dịch vụ sửa chữa.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const categoryOptions = categories.map((cat) => ({ value: cat.id, label: cat.name }));

  if (loading) return (
    <div className="spinner-container"><div className="spinner" /><p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải chi tiết dịch vụ...</p></div>
  );

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/repair-services">Dịch vụ sửa chữa</Link>
        <span className="breadcrumb-sep"><svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span className="breadcrumb-current">Chỉnh sửa dịch vụ #{id}</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa dịch vụ sửa chữa</div>
              <div className="form-card-subtitle">Cập nhật dịch vụ #{id}{form.serviceName && <span style={{ color: "var(--primary)", fontWeight: 600 }}> — {form.serviceName}</span>}</div>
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
              <SelectInput label="Danh mục dịch vụ" name="categoryId" value={form.categoryId} onChange={change} options={categoryOptions} error={errors.categoryId} required placeholder="Chọn danh mục" />
              <FormInput label="Tên dịch vụ" name="serviceName" value={form.serviceName} onChange={change} error={errors.serviceName} required placeholder="Ví dụ: Thay dầu nhớt động cơ" />
              <FormInput label="Đơn giá chuẩn (₫)" name="price" type="number" value={form.price} onChange={change} error={errors.price} required placeholder="Ví dụ: 150000" />
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="description">Mô tả dịch vụ</label>
                <textarea id="description" name="description" value={form.description} onChange={change} placeholder="Nhập mô tả quy trình thực hiện dịch vụ..." rows={4} style={{ border: "1.5px solid var(--border)", borderRadius: "var(--radius-md)", padding: "10px 14px", fontFamily: "inherit", fontSize: "14px", outline: "none", resize: "vertical", transition: "all 0.2s" }} />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/repair-services")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (<><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />Đang cập nhật...</>) : (<><svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="20 6 9 17 4 12"/></svg>Cập nhật dịch vụ</>)}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default RepairServiceEdit;