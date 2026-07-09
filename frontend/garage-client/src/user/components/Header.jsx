import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const [scrolled, setScrolled] = useState(false);

  // Monitor scroll to apply premium blur effects
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("user");
    navigate("/login");
  };

  const handleHashLink = (hash) => {
    if (location.pathname === "/home") {
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate(`/home#${hash}`);
    }
  };

  const hasAdminAccess = user && ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"].includes(user.role);

  return (
    <header className={`user-header ${scrolled ? "scrolled" : ""}`}>
      <div className="header-container">
        {/* Brand Logo */}
        <Link to="/home" className="header-logo">
          <div className="logo-icon-wrapper">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {/* Custom Gear Cog icon */}
              <circle cx="12" cy="12" r="3" fill="#ff6a1a" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </div>
          <div className="logo-text-group">
            <span className="logo-main-text">GMS</span>
            <span className="logo-sub-text">GARAGE MANAGEMENT SYSTEM</span>
          </div>
        </Link>

        {/* Navigation items */}
        <nav className="header-nav">
          <NavLink to="/home" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            Trang chủ
          </NavLink>
          <NavLink to="/services" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            Dịch vụ
          </NavLink>
          <NavLink to="/booking" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            Đặt lịch
          </NavLink>
          <button onClick={() => handleHashLink("pricing")} className="nav-item btn-link-nav">
            Bảng giá
          </button>
          <button onClick={() => handleHashLink("promotions")} className="nav-item btn-link-nav">
            Khuyến mãi
          </button>
          <button onClick={() => handleHashLink("news")} className="nav-item btn-link-nav">
            Tin tức
          </button>
          <button onClick={() => handleHashLink("contact")} className="nav-item btn-link-nav">
            Liên hệ
          </button>
        </nav>

        {/* Header Actions */}
        <div className="header-actions">
          {/* Hotline Info */}
          <div className="header-hotline">
            <svg className="phone-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <div className="hotline-text">
              <span className="hotline-label">Hotline</span>
              <span className="hotline-number">1900 1234</span>
            </div>
          </div>

          {/* Notification bell */}
          <div className="header-notification">
            <svg className="bell-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="notification-badge">3</span>
          </div>

          {/* User Section */}
          {user ? (
            <div className="user-info-wrapper">
              {hasAdminAccess && (
                <Link to="/admin/dashboard" className="btn-admin-portal">
                  <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <rect x="3" y="3" width="7" height="9" />
                    <rect x="14" y="3" width="7" height="5" />
                    <rect x="14" y="12" width="7" height="9" />
                    <rect x="3" y="16" width="7" height="5" />
                  </svg>
                  Quản trị
                </Link>
              )}
              <span className="welcome-name">Chào, {user.fullName || user.username}</span>
              <button onClick={handleLogout} className="btn-logout-client">
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-login-client">
              <svg className="login-user-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Đăng nhập
            </Link>
          )}
        </div>
      </div>

      <style>{`
        .user-header {
          background: rgba(10, 12, 16, 0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          position: sticky;
          top: 0;
          z-index: 1000;
          color: #fff;
          font-family: 'Inter', sans-serif;
          transition: all 0.3s ease;
        }
        .user-header.scrolled {
          background: rgba(8, 10, 12, 0.95);
          border-bottom: 1px solid rgba(255, 106, 26, 0.2);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.5);
        }
        .header-container {
          max-width: 1200px;
          margin: 0 auto;
          height: 72px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
        }
        .header-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #fff;
          transition: var(--transition);
        }
        .logo-icon-wrapper {
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          animation: spin-slow 15s linear infinite;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .logo-text-group {
          display: flex;
          flex-direction: column;
          line-height: 1.1;
        }
        .logo-main-text {
          font-size: 22px;
          font-weight: 900;
          letter-spacing: 0.5px;
          color: #fff;
        }
        .logo-sub-text {
          font-size: 8px;
          font-weight: 700;
          letter-spacing: 1px;
          color: var(--primary);
        }
        .header-nav {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .nav-item {
          text-decoration: none;
          color: #b3bac5;
          font-size: 14px;
          font-weight: 600;
          padding: 8px 14px;
          border-radius: var(--radius-md);
          transition: all 0.2s ease;
          position: relative;
          background: transparent;
          border: none;
          cursor: pointer;
          font-family: inherit;
        }
        .nav-item:hover {
          color: #fff;
        }
        .nav-item.active {
          color: var(--primary);
        }
        .nav-item.active::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 14px;
          right: 14px;
          height: 2px;
          background-color: var(--primary);
          border-radius: 2px;
          box-shadow: 0 0 8px var(--primary);
        }
        .btn-link-nav {
          display: inline-flex;
          align-items: center;
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .header-hotline {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-right: 16px;
          border-right: 1px solid rgba(255, 255, 255, 0.15);
        }
        .phone-icon {
          color: var(--primary);
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        .hotline-text {
          display: flex;
          flex-direction: column;
          line-height: 1.2;
        }
        .hotline-label {
          font-size: 10px;
          color: #8c96a3;
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        .hotline-number {
          font-size: 14px;
          font-weight: 700;
          color: var(--primary);
        }
        .header-notification {
          position: relative;
          cursor: pointer;
          color: #b3bac5;
          transition: var(--transition);
          display: flex;
          align-items: center;
        }
        .header-notification:hover {
          color: #fff;
        }
        .notification-badge {
          position: absolute;
          top: -6px;
          right: -6px;
          background: var(--primary);
          color: #fff;
          font-size: 9px;
          font-weight: 800;
          border-radius: 50%;
          width: 14px;
          height: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #0f1115;
          box-shadow: 0 0 4px var(--primary);
        }
        .user-info-wrapper {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .welcome-name {
          font-size: 13px;
          color: #e2e8f0;
          font-weight: 600;
        }
        .btn-admin-portal {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 106, 26, 0.1);
          border: 1px solid rgba(255, 106, 26, 0.5);
          color: var(--primary);
          font-size: 12px;
          padding: 6px 12px;
          border-radius: var(--radius-md);
          text-decoration: none;
          font-weight: 700;
          transition: var(--transition);
        }
        .btn-admin-portal:hover {
          background: var(--primary);
          color: #fff;
          box-shadow: var(--shadow-primary);
        }
        .btn-login-client {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          color: #fff;
          border: 1.5px solid rgba(255, 255, 255, 0.25);
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          padding: 8px 18px;
          border-radius: 30px;
          transition: all 0.3s ease;
        }
        .btn-login-client:hover {
          background: #fff;
          color: #0f1115;
          border-color: #fff;
          box-shadow: 0 4px 15px rgba(255, 255, 255, 0.15);
        }
        .btn-logout-client {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #b3bac5;
          font-size: 12px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
          font-family: inherit;
        }
        .btn-logout-client:hover {
          color: #fff;
          border-color: #fff;
          background: rgba(255, 255, 255, 0.05);
        }
        @media (max-width: 992px) {
          .header-nav {
            display: none; /* simple hidden nav for simplicity in mockup layout */
          }
        }
      `}</style>
    </header>
  );
}

export default Header;

