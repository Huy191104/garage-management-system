import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import customerService from "../../../shared/services/customerService";
import FormInput from "../../../shared/components/common/FormInput";
import { useToast } from "../../../shared/components/common/Toast";

function CustomerEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();
  const [createAccount, setCreateAccount] = useState(false);
  const [hadAccount, setHadAccount] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    address: "",
    username: "",
    password: "",
  });

  useEffect(() => {
    loadCustomer();
  }, []);

  const loadCustomer = async () => {
    setLoading(true);
    try {
      const res = await customerService.getById(id);
      const data = res.data.data;
      setForm({
        fullName: data.fullName || "",
        phone: data.phone || "",
        email: data.email || "",
        address: data.address || "",
        username: data.username || "",
        password: "",
      });
      setHadAccount(!!data.username);
      setCreateAccount(!!data.username);
    } catch (error) {
      showToast("Lỗi", "Không thể tải thông tin khách hàng.", "error");
    } finally {
      setLoading(false);
    }
  };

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
      if (!hadAccount && !form.password.trim()) {
        tempErrors.password = "Mật khẩu là bắt buộc khi cấp tài khoản mới";
      } else if (form.password.trim() && form.password.length < 6) {
        tempErrors.password = "Mật khẩu phải từ 6 ký tự";
      }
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
        if (form.password.trim()) {
          payload.password = form.password;
        }
      }
      await customerService.update(id, payload);
      showToast("Thành công", "Đã cập nhật hồ sơ khách hàng thành công.", "success");
      navigate("/admin/customers");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật hồ sơ khách hàng.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>
          Đang tải hồ sơ khách hàng...
        </p>
      </div>
    );
  }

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
        <Link className="breadcrumb-link" to={`/admin/customers/${id}`}>Khách hàng #{id}</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </span>
        <span className="breadcrumb-current">Chỉnh sửa</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          {/* Form Header */}
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </div>
            <div>
              <div className="form-card-title">Chỉnh sửa hồ sơ khách hàng</div>
              <div className="form-card-subtitle">
                Cập nhật thông tin khách hàng #{id}
                {form.fullName && (
                  <span style={{ color: "var(--primary)", fontWeight: 600 }}> — {form.fullName}</span>
                )}
              </div>
            </div>
            {/* Editing indicator badge */}
            <div style={{ marginLeft: "auto" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "5px 12px",
                  background: "var(--warning-light)",
                  color: "var(--warning)",
                  borderRadius: "9999px",
                  fontSize: "12px",
                  fontWeight: 700,
                  border: "1px solid #fde68a",
                }}
              >
                <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                ĐANG CHỈNH SỬA
              </span>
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

              <div className="field" style={{ gridColumn: "1 / -1" }}>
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
                    disabled={hadAccount}
                    style={{ width: "16px", height: "16px", cursor: hadAccount ? "not-allowed" : "pointer", accentColor: "var(--primary)" }}
                  />
                  <label htmlFor="createAccount" style={{ fontWeight: 600, fontSize: "14px", cursor: hadAccount ? "not-allowed" : "pointer", color: "var(--text-main)" }}>
                    {hadAccount ? "Khách hàng này đã có tài khoản trực tuyến" : "Cấp tài khoản đăng nhập trực tuyến cho khách hàng này"}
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
                      disabled={hadAccount}
                      placeholder="Nhập tên đăng nhập"
                      hint={hadAccount ? "Tên đăng nhập không thể thay đổi" : undefined}
                    />

                    <FormInput
                      label={hadAccount ? "Đổi mật khẩu mới (Tùy chọn)" : "Mật khẩu"}
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={handleChange}
                      error={errors.password}
                      required={!hadAccount}
                      placeholder={hadAccount ? "Để trống nếu không muốn đổi mật khẩu" : "Nhập mật khẩu (tối thiểu 6 ký tự)"}
                      hint={hadAccount ? "Nhập mật khẩu mới nếu muốn thay đổi" : undefined}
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
              onClick={() => navigate(`/admin/customers/${id}`)}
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
                  Đang cập nhật...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Cập nhật thông tin
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CustomerEdit;