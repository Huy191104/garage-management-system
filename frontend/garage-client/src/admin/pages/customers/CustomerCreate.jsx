import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import customerService from "../../../shared/services/customerService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function CustomerCreate() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [createAccount, setCreateAccount] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    username: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.fullName.trim()) tempErrors.fullName = "Họ và tên là bắt buộc";
    if (!form.phone.trim()) tempErrors.phone = "Số điện thoại là bắt buộc";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      tempErrors.email = "Định dạng email không hợp lệ";
    }
    if (createAccount) {
      if (!form.username.trim()) tempErrors.username = "Tên đăng nhập là bắt buộc";
      if (!form.password.trim()) tempErrors.password = "Mật khẩu là bắt buộc";
      else if (form.password.length < 6) tempErrors.password = "Mật khẩu phải từ 6 ký tự";
    }
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        address: form.address.trim() || null,
      };
      if (createAccount) {
        payload.username = form.username.trim();
        payload.password = form.password;
      }
      await customerService.create(payload);
      showToast("Thành công", "Đã tạo hồ sơ khách hàng thành công.", "success");
      navigate("/admin/customers");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể tạo hồ sơ khách hàng.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/customers">Khách hàng</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
        <span className="breadcrumb-current">Thêm khách hàng mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          {/* Form Header */}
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
              <div className="form-card-title">Thêm khách hàng mới</div>
              <div className="form-card-subtitle">Điền thông tin để đăng ký hồ sơ khách hàng mới</div>
            </div>
          </div>

          {/* Form Body */}
          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <FormInput
                label="Họ và tên"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                error={errors.fullName}
                required
                placeholder="Nhập họ và tên khách hàng"
              />

              <FormInput
                label="Số điện thoại"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                error={errors.phone}
                required
                placeholder="Ví dụ: 0912 345 678"
                hint="Số điện thoại liên lạc chính"
              />

              <FormInput
                label="Địa chỉ Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="khachhang@domain.com"
                hint="Không bắt buộc — dùng để gửi thông báo"
              />

              <div className="field form-grid-full" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="address">Địa chỉ thường trú / Hóa đơn</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                  className="form-control"
                />
              </div>

              {/* Collapsible Web Account Section */}
              <div className="form-grid-full" style={{ gridColumn: "1 / -1", marginTop: "10px", borderTop: "1px solid var(--border)", paddingTop: "20px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "15px" }}>
                  <input
                    type="checkbox"
                    id="createAccount"
                    checked={createAccount}
                    onChange={(e) => setCreateAccount(e.target.checked)}
                    style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "var(--primary)" }}
                  />
                  <label htmlFor="createAccount" style={{ fontWeight: 600, fontSize: "14px", cursor: "pointer", color: "var(--text-main)" }}>
                    Cấp tài khoản đăng nhập trực tuyến cho khách hàng này
                  </label>
                </div>

                {createAccount && (
                  <div className="form-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    <FormInput
                      label="Tên đăng nhập (Username)"
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      error={errors.username}
                      required
                      placeholder="Nhập tên đăng nhập"
                    />

                    <FormInput
                      label="Mật khẩu"
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={handleChange}
                      error={errors.password}
                      required
                      placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Form Footer */}
          <div className="form-card-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/admin/customers")}
              disabled={submitting}
            >
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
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
                  <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Lưu khách hàng
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CustomerCreate;