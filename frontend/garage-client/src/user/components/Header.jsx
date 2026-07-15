import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import appointmentService from "../../shared/services/appointmentService";
import repairOrderService from "../../shared/services/repairOrderService";
import vehicleService from "../../shared/services/vehicleService";
import invoiceService from "../../shared/services/invoiceService";

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Load and generate notifications
  const loadNotifications = async () => {
    if (!user) {
      setNotifications([
        {
          id: "guest_welcome",
          title: "Chào mừng bạn đến với GMS! 🚗",
          message: "Đăng nhập ngay để dễ dàng đặt lịch và theo dõi tiến độ sửa chữa xe trực tuyến nhé.",
          time: new Date().toISOString(),
          read: false,
          type: "info",
          link: "/login"
        }
      ]);
      return;
    }

    try {
      const userSettings = JSON.parse(localStorage.getItem(`gms_noti_settings_${user.id}`) || '{"readIds":[],"deletedIds":[]}');

      // Fetch user data
      const [appRes, ordersRes, invoicesRes, vehicleRes] = await Promise.all([
        appointmentService.getAll().catch(() => ({ data: { data: [] } })),
        repairOrderService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        invoiceService.getAll().catch(() => ({ data: { data: [] } })),
        vehicleService.getAll().catch(() => ({ data: { data: [] } }))
      ]);

      const allAppointments = appRes?.data?.data || [];
      const allOrders = ordersRes?.data?.data || [];
      const allInvoices = invoicesRes?.data?.data || [];
      const allVehicles = vehicleRes?.data?.data || [];

      // Filter vehicles owned by customer
      const myVehicles = user.customerId ? allVehicles.filter(v => v.customerId === user.customerId) : [];
      const myVehicleIds = myVehicles.map(v => v.id);

      // Filter appointments
      const myAppointments = allAppointments.filter(app =>
        myVehicleIds.includes(app.vehicleId) ||
        (user.phone && app.phone === user.phone) ||
        (user.fullName && app.customerName === user.fullName)
      );

      // Filter orders
      const myOrders = allOrders.filter(o => myVehicleIds.includes(o.vehicleId));
      const myOrdersWithInvoices = myOrders.map(order => {
        const inv = allInvoices.find(invoice => Number(invoice.repairOrderId) === Number(order.id));
        return { ...order, invoice: inv };
      });

      const list = [];

      // 1. Welcome Promo Notification
      const welcomeId = "promo_welcome";
      if (!userSettings.deletedIds.includes(welcomeId)) {
        list.push({
          id: welcomeId,
          title: "Ưu đãi thành viên mới 🎁",
          message: "Chào mừng bạn đến với Garage GMS! Hãy sử dụng các mã giảm giá ở mục khuyến mãi khi thanh toán dịch vụ. ",
          time: new Date().toISOString(),
          read: userSettings.readIds.includes(welcomeId),
          type: "promotion",
          link: "/home#promotions"
        });
      }

      // 2. Add appointments notifications
      myAppointments.forEach(app => {
        const notiId = `appt_${app.id}_${app.status}`;
        if (!userSettings.deletedIds.includes(notiId)) {
          let msg = "";
          let title = "Lịch hẹn sửa chữa 📅";
          if (app.status === "CONFIRMED" || app.status === "APPROVED" || app.status === "XAC_NHAN" || app.status === "Hoàn thành") {
            msg = `Lịch hẹn sửa xe lúc ${new Date(app.appointmentDate).toLocaleString("vi-VN")} của bạn đã được xác nhận.`;
          } else if (app.status === "PENDING" || app.status === "CHO_DUYET" || app.status === "Chờ xác nhận") {
            msg = `Yêu cầu đặt lịch hẹn lúc ${new Date(app.appointmentDate).toLocaleString("vi-VN")} đang chờ duyệt.`;
          } else if (app.status === "CANCELLED" || app.status === "HUY" || app.status === "Hủy") {
            msg = `Lịch hẹn sửa xe lúc ${new Date(app.appointmentDate).toLocaleString("vi-VN")} đã bị hủy.`;
          } else {
            msg = `Lịch hẹn lúc ${new Date(app.appointmentDate).toLocaleString("vi-VN")} có trạng thái: ${app.status}.`;
          }

          list.push({
            id: notiId,
            title,
            message: msg,
            time: app.createdAt || new Date().toISOString(),
            read: userSettings.readIds.includes(notiId),
            type: "appointment",
            link: `/appointment-tracking?phone=${encodeURIComponent(app.phone)}&key=${encodeURIComponent(app.id)}`
          });
        }
      });

      // 3. Add repair orders notifications
      myOrdersWithInvoices.forEach(order => {
        const notiId = `repair_${order.id}_${order.status}_${order.invoice?.status}`;
        if (!userSettings.deletedIds.includes(notiId)) {
          let msg = "";
          let title = "Tiến độ sửa chữa 🚗";
          let type = "repair";

          if (order.status === "CHO_THANH_TOAN" || (order.invoice && order.invoice.status === "UNPAID")) {
            title = "Hóa đơn cần thanh toán 💳";
            msg = `Xe [${order.licensePlate}] đã sửa xong. Vui lòng thanh toán hóa đơn giá trị ${Number(order.invoice?.totalAmount || 0).toLocaleString("vi-VN")}đ.`;
            type = "invoice";
          } else if (order.status === "DANG_SUA_CHUA" || order.status === "Đang sửa chữa") {
            msg = `Xe [${order.licensePlate}] đang được tiến hành sửa chữa tại garage GMS.`;
          } else if (order.status === "HOAN_THANH" || order.status === "Hoàn thành") {
            msg = `Xe [${order.licensePlate}] đã hoàn thành sửa chữa & bàn giao thành công.`;
          } else {
            msg = `Phiếu sửa xe [${order.licensePlate}] có trạng thái mới: ${order.status}.`;
          }

          list.push({
            id: notiId,
            title,
            message: msg,
            time: order.updatedAt || order.createdAt || new Date().toISOString(),
            read: userSettings.readIds.includes(notiId),
            type,
            link: `/repair-tracking?plate=${order.licensePlate || ""}`
          });
        }
      });

      list.sort((a, b) => new Date(b.time) - new Date(a.time));
      setNotifications(list);
    } catch (err) {
      console.error("Error loading notifications:", err);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user?.id]);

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

  // Monitor clicks outside to close dropdowns
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest(".user-profile-dropdown-container")) {
        setDropdownOpen(false);
      }
      if (!e.target.closest(".header-notification-container")) {
        setNotiOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const handleNotiToggle = () => {
    setNotiOpen(!notiOpen);
    setDropdownOpen(false);
    if (!notiOpen) {
      loadNotifications();
    }
  };

  const markAllAsRead = () => {
    if (!user) return;
    const userSettings = JSON.parse(localStorage.getItem(`gms_noti_settings_${user.id}`) || '{"readIds":[],"deletedIds":[]}');
    notifications.forEach(noti => {
      if (!userSettings.readIds.includes(noti.id)) {
        userSettings.readIds.push(noti.id);
      }
    });
    localStorage.setItem(`gms_noti_settings_${user.id}`, JSON.stringify(userSettings));
    setNotifications(prev => prev.map(noti => ({ ...noti, read: true })));
  };

  const clearAllNotifications = () => {
    if (!user) return;
    const userSettings = JSON.parse(localStorage.getItem(`gms_noti_settings_${user.id}`) || '{"readIds":[],"deletedIds":[]}');
    notifications.forEach(noti => {
      if (!userSettings.deletedIds.includes(noti.id)) {
        userSettings.deletedIds.push(noti.id);
      }
    });
    localStorage.setItem(`gms_noti_settings_${user.id}`, JSON.stringify(userSettings));
    setNotifications([]);
  };

  const handleNotificationClick = (noti) => {
    if (user) {
      const userSettings = JSON.parse(localStorage.getItem(`gms_noti_settings_${user.id}`) || '{"readIds":[],"deletedIds":[]}');
      if (!userSettings.readIds.includes(noti.id)) {
        userSettings.readIds.push(noti.id);
        localStorage.setItem(`gms_noti_settings_${user.id}`, JSON.stringify(userSettings));
      }
    }
    setNotiOpen(false);
    navigate(noti.link);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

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
          <NavLink to="/supported-brands" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            Hãng xe
          </NavLink>

          <button onClick={() => handleHashLink("promotions")} className="nav-item btn-link-nav">
            Khuyến mãi
          </button>
          <NavLink to="/news" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            Tin tức
          </NavLink>
          <NavLink to="/contact" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            Liên hệ
          </NavLink>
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
          <div className="header-notification-container">
            <button
              className={`header-notification-btn ${notiOpen ? "active" : ""}`}
              onClick={handleNotiToggle}
              title="Thông báo"
            >
              <svg className="bell-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </button>

            {notiOpen && (
              <div className="notification-dropdown-menu">
                <div className="noti-dropdown-header">
                  <span className="noti-header-title">Thông báo</span>
                  {notifications.length > 0 && user && (
                    <button className="btn-mark-all-read" onClick={markAllAsRead}>
                      Đánh dấu đã đọc
                    </button>
                  )}
                </div>

                <div className="noti-dropdown-list">
                  {notifications.length === 0 ? (
                    <div className="noti-empty-state">
                      <svg className="empty-bell-icon" viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                      <p className="empty-text">Hộp thư trống</p>
                    </div>
                  ) : (
                    notifications.map(noti => (
                      <div
                        key={noti.id}
                        className={`noti-item ${noti.read ? "read" : "unread"}`}
                        onClick={() => handleNotificationClick(noti)}
                      >
                        <div className="noti-item-dot-wrapper">
                          {!noti.read && <span className="noti-unread-dot"></span>}
                        </div>
                        <div className="noti-item-content">
                          <div className="noti-item-title-row">
                            <span className="noti-item-title">{noti.title}</span>
                            <span className="noti-item-time">
                              {new Date(noti.time).toLocaleDateString("vi-VN", { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="noti-item-msg">{noti.message}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {notifications.length > 0 && user && (
                  <div className="noti-dropdown-footer">
                    <button className="btn-clear-all-noti" onClick={clearAllNotifications}>
                      Xóa tất cả thông báo
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Vehicle Registration Button - Always visible, links to register or login */}
          <Link to={user ? "/profile?tab=vehicles&action=register" : "/login"} className="btn-register-vehicle-header">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Đăng ký xe
          </Link>

          {/* User Section with Dropdown */}
          {user ? (
            <div className="user-profile-dropdown-container">
              <button
                className="user-profile-trigger-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
              >
                <div className="user-avatar-circle">
                  {(user.fullName || user.username).split(" ").filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase()}
                </div>
                <span className="welcome-name">{user.fullName || user.username}</span>
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" className={`dropdown-chevron-icon ${dropdownOpen ? "open" : ""}`}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="user-profile-dropdown-menu">
                  <div className="dropdown-user-header">
                    <div className="dropdown-user-name">{user.fullName || user.username}</div>
                    <div className="dropdown-user-email">{user.email || `@${user.username}`}</div>
                  </div>

                  <div className="dropdown-menu-divider"></div>

                  <Link
                    to="/profile?tab=info"
                    className="dropdown-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                    Hồ sơ cá nhân
                  </Link>

                  <Link
                    to="/profile?tab=vehicles"
                    className="dropdown-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><rect x="1" y="3" width="15" height="13" rx="2" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>
                    Xe của tôi
                  </Link>

                  <Link
                    to="/appointment-tracking"
                    className="dropdown-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                    Lịch hẹn của tôi
                  </Link>

                  <Link
                    to="/profile?tab=repair"
                    className="dropdown-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>
                    Lịch sử sửa chữa
                  </Link>

                  <Link
                    to="/profile?tab=password"
                    className="dropdown-menu-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                    Đổi mật khẩu
                  </Link>

                  {hasAdminAccess && (
                    <>
                      <div className="dropdown-menu-divider"></div>
                      <Link
                        to="/admin/dashboard"
                        className="dropdown-menu-item admin-item"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></svg>
                        Trang quản trị
                      </Link>
                    </>
                  )}

                  <div className="dropdown-menu-divider"></div>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      handleLogout();
                    }}
                    className="dropdown-menu-item logout-item"
                  >
                    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
                    Đăng xuất
                  </button>
                </div>
              )}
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
          max-width: 1300px;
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
          flex-wrap: nowrap;
          flex-shrink: 0;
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
          gap: 12px;
          flex-shrink: 0;
        }
        .header-hotline {
          display: flex;
          align-items: center;
          gap: 8px;
          padding-right: 16px;
          border-right: 1px solid rgba(255, 255, 255, 0.15);
        }
        @media (max-width: 1200px) {
          .header-hotline {
            display: none;
          }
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
        .header-notification-container {
          position: relative;
          display: inline-block;
          font-family: inherit;
        }
        .header-notification-btn {
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #b3bac5;
          transition: all 0.2s ease;
          padding: 8px;
          border-radius: 50%;
          outline: none;
          position: relative;
        }
        .header-notification-btn:hover, .header-notification-btn.active {
          color: #fff;
          background: rgba(255, 255, 255, 0.05);
        }
        .notification-badge {
          position: absolute;
          top: 0px;
          right: 0px;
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
        .notification-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 320px;
          background: rgba(17, 20, 26, 0.95);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg, 12px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.6);
          z-index: 1010;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: slide-up 0.2s ease;
        }
        .noti-dropdown-header {
          padding: 12px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }
        .noti-header-title {
          font-size: 14px;
          font-weight: 700;
          color: #fff;
        }
        .btn-mark-all-read {
          background: transparent;
          border: none;
          color: var(--primary);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          padding: 2px 4px;
          transition: all 0.2s ease;
        }
        .btn-mark-all-read:hover {
          text-decoration: underline;
          opacity: 0.9;
        }
        .noti-dropdown-list {
          max-height: 350px;
          overflow-y: auto;
        }
        .noti-dropdown-list::-webkit-scrollbar {
          width: 5px;
        }
        .noti-dropdown-list::-webkit-scrollbar-track {
          background: transparent;
        }
        .noti-dropdown-list::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        .noti-dropdown-list::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        .noti-empty-state {
          padding: 40px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          color: #64748b;
        }
        .empty-bell-icon {
          color: rgba(255, 255, 255, 0.15);
          animation: swing 2s infinite ease-in-out;
        }
        @keyframes swing {
          0% { transform: rotate(0deg); }
          10% { transform: rotate(15deg); }
          20% { transform: rotate(-10deg); }
          30% { transform: rotate(5deg); }
          40% { transform: rotate(-5deg); }
          50% { transform: rotate(0deg); }
          100% { transform: rotate(0deg); }
        }
        .empty-text {
          font-size: 13px;
          font-weight: 500;
        }
        .noti-item {
          padding: 12px 16px;
          display: flex;
          gap: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          text-align: left;
        }
        .noti-item:last-child {
          border-bottom: none;
        }
        .noti-item:hover {
          background: rgba(255, 106, 26, 0.06);
        }
        .noti-item.unread {
          background: rgba(255, 106, 26, 0.02);
        }
        .noti-item-dot-wrapper {
          width: 8px;
          display: flex;
          align-items: flex-start;
          padding-top: 4px;
        }
        .noti-unread-dot {
          width: 6px;
          height: 6px;
          background: var(--primary);
          border-radius: 50%;
          box-shadow: 0 0 6px var(--primary);
        }
        .noti-item-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .noti-item-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .noti-item-title {
          font-size: 13px;
          font-weight: 700;
          color: #fff;
        }
        .noti-item-time {
          font-size: 10px;
          color: #64748b;
          white-space: nowrap;
        }
        .noti-item-msg {
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.4;
          margin: 0;
        }
        .noti-dropdown-footer {
          padding: 8px 16px;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          display: flex;
          justify-content: center;
          background: rgba(0, 0, 0, 0.1);
        }
        .btn-clear-all-noti {
          background: transparent;
          border: none;
          color: #f87171;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          padding: 4px;
          transition: all 0.2s ease;
        }
        .btn-clear-all-noti:hover {
          text-decoration: underline;
          opacity: 0.9;
        }
        .user-info-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .welcome-name {
          font-size: 13px;
          color: #e2e8f0;
          font-weight: 600;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
          max-width: 110px;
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

        .user-profile-dropdown-container {
          position: relative;
          display: inline-block;
          font-family: inherit;
        }
        .user-profile-trigger-btn {
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 40px;
          transition: all 0.2s ease;
          color: #fff;
          outline: none;
        }
        .user-profile-trigger-btn:hover {
          background: rgba(255, 255, 255, 0.05);
        }
        .user-avatar-circle {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #ff6a1a 0%, #e25a0f 100%);
          color: #fff;
          font-size: 13px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(255, 106, 26, 0.3);
          flex-shrink: 0;
        }
        .dropdown-chevron-icon {
          color: #8c96a3;
          transition: transform 0.2s ease;
          flex-shrink: 0;
        }
        .dropdown-chevron-icon.open {
          transform: rotate(180deg);
        }
        .user-profile-dropdown-menu {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 220px;
          background: #11141a;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
          z-index: 1010;
          padding: 8px 0;
          animation: slide-up 0.2s ease;
        }
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .dropdown-user-header {
          padding: 10px 16px;
          text-align: left;
        }
        .dropdown-user-name {
          font-size: 13.5px;
          font-weight: 700;
          color: #fff;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
        }
        .dropdown-user-email {
          font-size: 11px;
          color: #8c96a3;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
          margin-top: 2px;
        }
        .dropdown-menu-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.06);
          margin: 6px 0;
        }
        .dropdown-menu-item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 16px;
          background: transparent;
          border: none;
          color: #cbd5e1;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }
        .dropdown-menu-item:hover {
          background: rgba(255, 106, 26, 0.08);
          color: var(--primary);
        }
        .dropdown-menu-item.admin-item {
          color: #ffb74d;
        }
        .dropdown-menu-item.admin-item:hover {
          background: rgba(255, 183, 77, 0.08);
          color: #ffb74d;
        }
        .dropdown-menu-item.logout-item {
          color: #f87171;
        }
        .dropdown-menu-item.logout-item:hover {
          background: rgba(248, 113, 113, 0.08);
          color: #f87171;
        }

        .btn-register-vehicle-header {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: var(--radius-md, 8px);
          font-size: 12.5px;
          font-weight: 700;
          color: #fff;
          background: rgba(255, 106, 26, 0.1);
          border: 1px solid rgba(255, 106, 26, 0.4);
          text-decoration: none;
          transition: all 0.2s ease;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .btn-register-vehicle-header:hover {
          background: var(--primary);
          border-color: var(--primary);
          box-shadow: 0 4px 12px rgba(255, 106, 26, 0.2);
        }
      `}</style>
    </header>
  );
}

export default Header;

