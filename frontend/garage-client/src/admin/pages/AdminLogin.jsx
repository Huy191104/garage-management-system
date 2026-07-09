import { useState } from "react";
import { useNavigate } from "react-router-dom";
import authService from "../../shared/services/authService";

function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const response = await authService.login({
        username: username.trim(),
        password: password.trim(),
      });

      const user = response.data.data;
      
      const adminRoles = ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"];
      if (!adminRoles.includes(user.role)) {
        setError("Tài khoản khách hàng không được phép truy cập trang quản trị.");
        setLoading(false);
        return;
      }

      sessionStorage.setItem("user", JSON.stringify(user));
      
      if (user.role === "ADMIN" || user.role === "MANAGER") {
        navigate("/admin/dashboard");
      } else {
        navigate("/admin/repair-orders");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản, mật khẩu hoặc kết nối mạng."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card-wrapper">
        <div className="admin-login-card-header">
          <div className="admin-login-logo-container">
            <svg viewBox="0 0 24 24" width="36" height="36" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span className="admin-login-logo-text">GMS Control</span>
          </div>
          <p className="admin-login-subtitle">Hệ thống Quản lý Garage - Cổng Quản Trị</p>
        </div>

        {error && (
          <div className="admin-login-error-alert animate-shake">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="error-alert-icon">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="admin-login-field">
            <label htmlFor="username">Tài khoản quản trị</label>
            <div className="admin-input-group">
              <span className="admin-input-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập quản trị"
                disabled={loading}
                required
                autoComplete="username"
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label htmlFor="password">Mật khẩu</label>
            <div className="admin-input-group">
              <span className="admin-input-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                disabled={loading}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="admin-password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
                title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="admin-login-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="admin-login-spinner"></span>
            ) : (
              <>
                Đăng nhập quản trị
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="submit-btn-arrow">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>

      <style>{`
        .admin-login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at top right, #1a202c 0%, #0f172a 100%);
          padding: 20px;
          font-family: 'Inter', sans-serif;
        }
        .admin-login-card-wrapper {
          background: rgba(30, 41, 59, 0.7);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 40px;
          width: 100%;
          max-width: 440px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
        }
        .admin-login-card-header {
          text-align: center;
          margin-bottom: 30px;
        }
        .admin-login-logo-container {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #f97316;
          margin-bottom: 12px;
        }
        .admin-login-logo-text {
          font-size: 26px;
          font-weight: 800;
          letter-spacing: -0.5px;
          color: #fff;
        }
        .admin-login-subtitle {
          color: #94a3b8;
          font-size: 14px;
        }
        .admin-login-error-alert {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          line-height: 1.5;
        }
        .admin-login-form {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .admin-login-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .admin-login-field label {
          color: #cbd5e1;
          font-size: 13px;
          font-weight: 600;
        }
        .admin-input-group {
          position: relative;
          display: flex;
          align-items: center;
        }
        .admin-input-icon {
          position: absolute;
          left: 14px;
          color: #64748b;
          display: flex;
          align-items: center;
        }
        .admin-input-group input {
          width: 100%;
          padding: 12px 14px 12px 42px;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: #fff;
          font-size: 14px;
          outline: none;
          transition: all 0.2s ease;
        }
        .admin-input-group input:focus {
          border-color: #f97316;
          box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.25);
          background: rgba(15, 23, 42, 0.8);
        }
        .admin-password-toggle-btn {
          position: absolute;
          right: 14px;
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 0;
          transition: color 0.2s;
        }
        .admin-password-toggle-btn:hover {
          color: #94a3b8;
        }
        .admin-login-submit-btn {
          margin-top: 10px;
          background: #f97316;
          color: #fff;
          border: none;
          padding: 14px;
          border-radius: 8px;
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .admin-login-submit-btn:hover {
          background: #ea580c;
          box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
        }
        .admin-login-submit-btn:disabled {
          background: #9a3412;
          cursor: not-allowed;
          box-shadow: none;
        }
        .admin-login-spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .animate-shake {
          animation: shake 0.4s ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}

export default AdminLogin;
