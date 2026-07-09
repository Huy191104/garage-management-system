import { useState, useEffect } from "react";
import userService from "../../../shared/services/userService";
import roleService from "../../../shared/services/roleService";
import { useToast } from "../../../shared/components/common/Toast";

function Profile() {
  const { showToast } = useToast();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  const [loading, setLoading] = useState(user && user.id ? true : false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    roleId: ""
  });

  const loadProfile = async () => {
    setLoading(true);
    try {
      const [userRes, rolesRes] = await Promise.all([
        userService.getById(user.id),
        roleService.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      const userData = userRes.data.data;
      const allRoles = rolesRes.data.data || [];
      const currentRole = allRoles.find((r) => r.name === userData.role);

      setForm({
        fullName: userData.fullName || "",
        username: userData.username || "",
        email: userData.email || "",
        roleId: currentRole?.id || ""
      });
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải thông tin tài khoản.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.id) {
      const timer = setTimeout(() => {
        loadProfile();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleInputChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim()) {
      showToast("Lỗi", "Vui lòng điền họ tên và email.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        roleId: form.roleId ? Number(form.roleId) : undefined
      };

      await userService.update(user.id, payload);
      
      // Update local storage user info
      const updatedUser = { ...user, fullName: payload.fullName, email: payload.email, username: payload.username };
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
      
      showToast("Thành công", "Đã cập nhật thông tin tài khoản thành công.", "success");
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể cập nhật hồ sơ của bạn.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="portal-container profile-unauthorized">
        <div className="unauth-card">
          <h3>Vui lòng đăng nhập</h3>
          <p>Đăng nhập tài khoản của bạn để xem và chỉnh sửa thông tin cá nhân.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Hồ Sơ Cá Nhân</h1>
          <p>Quản lý thông tin tài khoản của bạn trên hệ thống GMS</p>
        </div>
      </div>

      <div className="portal-container profile-container">
        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải thông tin tài khoản...</p>
          </div>
        ) : (
          <div className="profile-workspace-card">
            <div className="profile-sidebar-brand">
              <div className="profile-avatar-large">
                {form.fullName ? form.fullName.split(" ").filter(Boolean).slice(0,2).map(w => w[0]).join("").toUpperCase() : "U"}
              </div>
              <h3>{form.fullName || user.username}</h3>
              <span className="badge-role-user">{user.role || "CUSTOMER"}</span>
            </div>

            <form onSubmit={handleSubmit} className="profile-details-form">
              <h3>Thông tin cá nhân</h3>
              
              <div className="profile-form-grid">
                <div className="field">
                  <label>Họ và tên *</label>
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleInputChange}
                    required
                    placeholder="Nhập họ và tên"
                  />
                </div>

                <div className="field">
                  <label>Địa chỉ Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    required
                    placeholder="vi-du@domain.com"
                  />
                </div>

                <div className="field">
                  <label>Tên đăng nhập (Username) *</label>
                  <input
                    type="text"
                    name="username"
                    value={form.username}
                    onChange={handleInputChange}
                    required
                    placeholder="Nhập tên đăng nhập"
                    disabled
                  />
                  <span className="input-helper">Tên đăng nhập hệ thống cố định</span>
                </div>
              </div>

              <div className="profile-form-actions">
                <button type="submit" className="btn-update-profile" disabled={submitting}>
                  {submitting ? "Đang lưu thay đổi..." : "Cập nhật hồ sơ"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <style>{`
        .profile-portal-page {
          background: var(--bg-subtle);
          padding-bottom: 80px;
          min-height: 500px;
          font-family: 'Inter', sans-serif;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border-bottom: 2px solid var(--primary);
          padding: 60px 24px;
          text-align: center;
          color: #fff;
        }
        .banner-content h1 {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 12px;
        }
        .banner-content p {
          color: #cbd5e1;
          font-size: 15px;
        }
        .profile-container {
          max-width: 900px;
          margin: 0 auto;
          padding: 40px 24px 0 24px;
        }
        .profile-workspace-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          display: grid;
          grid-template-columns: 260px 1fr;
          overflow: hidden;
          box-shadow: var(--shadow-md);
        }
        @media (max-width: 768px) {
          .profile-workspace-card {
            grid-template-columns: 1fr;
          }
        }
        .profile-sidebar-brand {
          background: var(--bg-subtle);
          border-right: 1px solid var(--border);
          padding: 40px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          text-align: center;
        }
        @media (max-width: 768px) {
          .profile-sidebar-brand {
            border-right: none;
            border-bottom: 1px solid var(--border);
          }
        }
        .profile-avatar-large {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff6a1a, #e25a0f);
          color: #fff;
          font-size: 28px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-md);
        }
        .profile-sidebar-brand h3 {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-main);
        }
        .badge-role-user {
          display: inline-block;
          font-size: 11px;
          font-weight: 700;
          color: var(--primary);
          background: var(--primary-light);
          border: 1px solid rgba(255, 106, 26, 0.2);
          padding: 4px 10px;
          border-radius: var(--radius-sm);
        }

        .profile-details-form {
          padding: 40px;
        }
        .profile-details-form h3 {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 24px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid var(--border);
          padding-bottom: 10px;
        }
        .profile-form-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 30px;
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .field label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .field input {
          padding: 10px 14px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius-md);
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: var(--bg-card);
          color: var(--text-main);
          transition: var(--transition);
        }
        .field input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px var(--primary-mid);
        }
        .field input:disabled {
          background: var(--bg-subtle);
          color: var(--text-muted);
          cursor: not-allowed;
        }
        .input-helper {
          font-size: 11px;
          color: var(--text-muted);
        }
        .btn-update-profile {
          background: var(--primary);
          color: #fff;
          border: none;
          padding: 12px 30px;
          font-weight: 700;
          font-size: 14px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
        }
        .btn-update-profile:hover {
          background: var(--primary-hover);
          box-shadow: var(--shadow-primary);
        }

        .profile-unauthorized {
          text-align: center;
          padding: 100px 24px;
        }
        .unauth-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          padding: 40px;
          border-radius: var(--radius-xl);
          max-width: 500px;
          margin: 0 auto;
          box-shadow: var(--shadow-md);
        }
        .unauth-card h3 {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 12px;
        }
        .unauth-card p {
          color: var(--text-muted);
          font-size: 14px;
        }
        .loader-container {
          text-align: center;
          padding: 80px 0;
          color: var(--text-muted);
        }
        .loader-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default Profile;
