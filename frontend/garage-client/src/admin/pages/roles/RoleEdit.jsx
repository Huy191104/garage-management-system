import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import roleService from "../../../shared/services/roleService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function RoleEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await roleService.getById(id);
      setForm({ name: res.data.data.name || "" });
    } catch (err) {
      showToast("Lỗi", "Không thể tải cấu hình vai trò bảo mật.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.name.trim()) tempErrors.name = "Tên vai trò là bắt buộc";

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await roleService.update(id, form);
      showToast("Thành công", "Cập nhật vai trò thành công.", "success");
      navigate("/admin/roles");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật cấu hình vai trò.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin vai trò...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/roles">Vai trò</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Chỉnh sửa vai trò</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="form-card-title">Chỉnh sửa vai trò bảo mật</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "11px", fontWeight: 700, border: "1px solid rgba(245, 158, 11, 0.2)" }}>ĐANG CHỈNH SỬA</span>
              </div>
              <div className="form-card-subtitle">Sửa đổi thẻ phạm vi phân quyền cho cấu hình tài khoản người dùng</div>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <div style={{ gridColumn: "1 / -1" }}>
                <FormInput
                  label="Tên vai trò"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  error={errors.name}
                  required
                  placeholder="Ví dụ: ADMIN, MANAGER, STAFF, TECHNICIAN"
                />
              </div>
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/roles")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="19" y1="12" x2="5" y2="12"/>
                <polyline points="12 19 5 12 12 5"/>
              </svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                  Đang cập nhật...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Cập nhật vai trò
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default RoleEdit;