import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import userService from "../../../shared/services/userService";
import roleService from "../../../shared/services/roleService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function UserEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    roleId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [userRes, rolesRes] = await Promise.all([
        userService.getById(id),
        roleService.getAll(),
      ]);

      const userData = userRes.data.data;
      const allRoles = rolesRes.data.data || [];
      const currentRole = allRoles.find((r) => r.name === userData.role);

      setForm({
        fullName: userData.fullName || "",
        username: userData.username || "",
        email: userData.email || "",
        roleId: currentRole?.id || "",
      });
      setRoles(allRoles);
    } catch (err) {
      showToast("Lỗi", "Không thể tải dữ liệu người dùng.", "error");
    } finally {
      setLoading(false);
    }
  };

  const change = (e) => {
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
    if (!form.fullName.trim()) tempErrors.fullName = "Họ và tên là bắt buộc";
    if (!form.username.trim()) tempErrors.username = "Tên đăng nhập là bắt buộc";
    if (!form.email.trim()) tempErrors.email = "Email là bắt buộc";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) tempErrors.email = "Email không hợp lệ";
    if (!form.roleId) tempErrors.roleId = "Vui lòng chọn vai trò";

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await userService.update(id, {
        ...form,
        roleId: Number(form.roleId),
      });
      showToast("Thành công", "Cập nhật tài khoản người dùng thành công.", "success");
      navigate("/admin/users");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật tài khoản người dùng.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const roleOptions = roles.map((role) => ({
    value: role.id,
    label: role.name,
  }));

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải thông tin người dùng...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/users">Người dùng</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Chỉnh sửa tài khoản người dùng</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <polyline points="17 11 19 13 23 9" />
              </svg>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span className="form-card-title">Chỉnh sửa tài khoản người dùng</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "4px 10px", background: "var(--warning-light)", color: "var(--warning)", borderRadius: "9999px", fontSize: "11px", fontWeight: 700, border: "1px solid rgba(245, 158, 11, 0.2)" }}>ĐANG CHỈNH SỬA</span>
              </div>
              <div className="form-card-subtitle">Sửa đổi thông tin đăng nhập, email liên hệ hoặc vai trò hệ thống</div>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <FormInput
                label="Họ và tên"
                name="fullName"
                value={form.fullName}
                onChange={change}
                error={errors.fullName}
                required
                placeholder="Nhập họ và tên người dùng"
              />

              <FormInput
                label="Địa chỉ email"
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                error={errors.email}
                required
                placeholder="vi-du@domain.com"
              />

              <FormInput
                label="Tên đăng nhập"
                name="username"
                value={form.username}
                onChange={change}
                error={errors.username}
                required
                placeholder="Nhập tên đăng nhập"
              />

              <SelectInput
                label="Vai trò bảo mật"
                name="roleId"
                value={form.roleId}
                onChange={change}
                options={roleOptions}
                error={errors.roleId}
                required
                placeholder="Chọn vai trò người dùng"
              />
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/users")} disabled={submitting}>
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
                  Cập nhật người dùng
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UserEdit;