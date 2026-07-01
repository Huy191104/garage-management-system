import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import userService from "../../../shared/services/userService";
import roleService from "../../../shared/services/roleService";
import FormInput from "../../../shared/components/common/FormInput";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function UserCreate() {
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [form, setForm] = useState({
    fullName: "",
    username: "",
    password: "",
    email: "",
    roleId: "",
  });

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    try {
      const res = await roleService.getAll();
      setRoles(res.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải vai trò bảo mật người dùng.", "error");
    }
  };

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    // Clear validation error when typing
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.fullName.trim()) tempErrors.fullName = "Họ và tên là bắt buộc";
    if (!form.username.trim()) tempErrors.username = "Tên đăng nhập là bắt buộc";
    if (!form.password) tempErrors.password = "Mật khẩu là bắt buộc";
    else if (form.password.length < 4) tempErrors.password = "Mật khẩu phải có ít nhất 4 ký tự";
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
      await userService.create({
        ...form,
        roleId: Number(form.roleId),
      });
      showToast("Thành công", "Tạo tài khoản người dùng thành công.", "success");
      navigate("/admin/users");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể tạo tài khoản người dùng. Hãy thử tên đăng nhập khác.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const roleOptions = roles.map((role) => ({
    value: role.id,
    label: role.name,
  }));

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/users">Người dùng</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Tài khoản người dùng mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="20" y1="8" x2="20" y2="14" />
                <line x1="23" y1="11" x2="17" y2="11" />
              </svg>
            </div>
            <div>
              <div className="form-card-title">Tạo tài khoản người dùng</div>
              <div className="form-card-subtitle">Thiết lập thông tin bảo mật và gán vai trò truy cập hệ thống</div>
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

              <FormInput
                label="Mật khẩu"
                name="password"
                type="password"
                value={form.password}
                onChange={change}
                error={errors.password}
                required
                placeholder="Nhập mật khẩu (tối thiểu 4 ký tự)"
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
                  Đang lưu...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Lưu người dùng
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default UserCreate;