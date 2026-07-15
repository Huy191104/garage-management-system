import { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import customerService from "../../shared/services/customerService";
import vehicleService from "../../shared/services/vehicleService";
import repairOrderService from "../../shared/services/repairOrderService";
import partService from "../../shared/services/partService";
import invoiceService from "../../shared/services/invoiceService";

const groups = [
  {
    title: "Tổng quan",
    links: [
      {
        to: "/admin/dashboard",
        label: "Bảng điều khiển",
        roles: ["ADMIN", "MANAGER"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="9" />
            <rect x="14" y="3" width="7" height="5" />
            <rect x="14" y="12" width="7" height="9" />
            <rect x="3" y="16" width="7" height="5" />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Giao diện & Marketing",
    links: [
      {
        to: "/admin/banners",
        label: "Quản lý Banner",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
            <line x1="3" y1="9" x2="21" y2="9" />
          </svg>
        ),
      },
      {
        to: "/admin/promotions",
        label: "Khuyến mãi",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
            <line x1="7" y1="7" x2="7.01" y2="7" />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Nội dung & Tin tức",
    links: [
      {
        to: "/admin/news",
        label: "Quản lý Tin tức",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z"/>
            <path d="M4 6V2"/>
            <line x1="9" y1="9" x2="15" y2="9"/>
            <line x1="9" y1="13" x2="15" y2="13"/>
            <line x1="9" y1="17" x2="12" y2="17"/>
          </svg>
        ),
      },
      {
        to: "/admin/news-categories",
        label: "Danh mục Tin tức",
        roles: ["ADMIN", "MANAGER"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6"/>
            <line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/>
            <line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/>
            <line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
        ),
      },
    ],
  },
  {
    title: "Khách hàng & Xe",
    links: [
      {
        to: "/admin/customers",
        label: "Khách hàng",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        ),
      },
      {
        to: "/admin/vehicles",
        label: "Danh sách xe",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" rx="2" ry="2" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
        ),
      },
      {
        to: "/admin/vehicle-brands",
        label: "Hãng xe",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M5.5 12h13" />
            <path d="M12 5.5v13" />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Dịch vụ & Kho",
    links: [
      {
        to: "/admin/repair-services",
        label: "Dịch vụ sửa chữa",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
          </svg>
        ),
      },
      {
        to: "/admin/service-categories",
        label: "Danh mục dịch vụ",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
        ),
      },
      {
        to: "/admin/parts",
        label: "Kho phụ tùng",
        roles: ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Vận hành",
    links: [
      {
        to: "/admin/appointments",
        label: "Lịch hẹn",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        ),
      },
      {
        to: "/admin/repair-orders",
        label: "Phiếu sửa chữa",
        roles: ["ADMIN", "MANAGER", "STAFF", "TECHNICIAN"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        ),
      },
      {
        to: "/admin/invoices",
        label: "Hóa đơn",
        roles: ["ADMIN", "MANAGER", "STAFF"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        ),
      },
    ],
  },
  {
    title: "Quản trị",
    links: [
      {
        to: "/admin/users",
        label: "Tài khoản người dùng",
        roles: ["ADMIN"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        ),
      },
      {
        to: "/admin/roles",
        label: "Phân quyền vai trò",
        roles: ["ADMIN"],
        icon: (
          <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        ),
      },
    ],
  },
];

import { ToastProvider } from "../../shared/components/common/Toast";

// Keep the rest of groups definition...
// Rename AdminLayout to AdminLayoutContent
function AdminLayoutContent() {
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({
    customers: [],
    vehicles: [],
    repairOrders: [],
    parts: []
  });
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);

  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [notificationsDropdownOpen, setNotificationsDropdownOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  // Refs for click outside
  const searchRef = useRef(null);
  const notificationRef = useRef(null);

  // Debounced search query fetching
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({
        customers: [],
        vehicles: [],
        repairOrders: [],
        parts: []
      });
      return;
    }

    setLoadingSearch(true);
    const delayDebounce = setTimeout(async () => {
      try {
        const query = searchQuery.trim();
        const [custRes, vehRes, roRes, partRes] = await Promise.all([
          customerService.getAll({ keyword: query, size: 5 }).catch(() => ({ data: { data: [] } })),
          vehicleService.getAll({ keyword: query, size: 5 }).catch(() => ({ data: { data: [] } })),
          repairOrderService.getAll({ keyword: query, size: 5 }).catch(() => ({ data: { data: [] } })),
          partService.getAll({ keyword: query, size: 5 }).catch(() => ({ data: { data: [] } }))
        ]);

        setSearchResults({
          customers: custRes?.data?.data || [],
          vehicles: vehRes?.data?.data || [],
          repairOrders: roRes?.data?.data || [],
          parts: partRes?.data?.data || []
        });
      } catch (err) {
        console.error("Lỗi khi tìm kiếm hệ thống:", err);
      } finally {
        setLoadingSearch(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Fetch dynamic notifications from backend
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    try {
      const [partRes, roRes, invRes] = await Promise.all([
        partService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        repairOrderService.getAll({ size: 50 }).catch(() => ({ data: { data: [] } })),
        invoiceService.getAll({ size: 10 }).catch(() => ({ data: { data: [] } }))
      ]);

      const parts = partRes?.data?.data || [];
      const orders = roRes?.data?.data || [];
      const invoices = invRes?.data?.data || [];

      const list = [];

      // 1. Check for low stock parts (< 10)
      parts.forEach((p) => {
        if (p.quantity !== undefined && p.quantity < 10) {
          list.push({
            id: `part-low-${p.id}`,
            title: `Phụ tùng sắp hết: ${p.partName}`,
            description: `Số lượng chỉ còn ${p.quantity} ${p.unit || "cái"}.`,
            type: "warning",
            link: `/admin/parts/edit/${p.id}`,
            time: "Cảnh báo kho"
          });
        }
      });

      // 2. Check for PENDING or WAITING repair orders
      orders.forEach((o) => {
        if (o.status === "PENDING" || o.status === "WAITING") {
          list.push({
            id: `ro-pending-${o.id}`,
            title: `Phiếu sửa chữa chờ duyệt: #${o.id}`,
            description: `Khách hàng: ${o.customerName || "N/A"} - Trạng thái: ${o.status}.`,
            type: "info",
            link: `/admin/repair-orders/detail/${o.id}`,
            time: "Chờ xử lý"
          });
        }
      });

      // 3. Check for recently created invoices
      invoices.forEach((i) => {
        list.push({
          id: `invoice-new-${i.id}`,
          title: `Hóa đơn mới được tạo: #${i.id}`,
          description: `Tổng tiền: ${Number(i.totalAmount || 0).toLocaleString("vi-VN")}đ.`,
          type: "success",
          link: `/admin/invoices/${i.id}`,
          time: "Gần đây"
        });
      });

      setNotifications(list);
    } catch (err) {
      console.error("Lỗi khi tải thông báo:", err);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Refresh notifications every 60 seconds
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdowns on route changes
  useEffect(() => {
    setSearchQuery("");
    setSearchDropdownOpen(false);
    setNotificationsDropdownOpen(false);
  }, [location.pathname]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close mobile sidebar on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  const toggleMobileSidebar = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogoutAction = () => {
    sessionStorage.removeItem("user");
    navigate("/admin/login");
  };

  // Filter links based on role
  const checkRoleAccess = (link) => {
    if (!link.roles) return true;
    return link.roles.includes(user?.role);
  };

  // Get display name of current route for breadcrumb
  const getCurrentPageTitle = () => {
    const activeLink = groups
      .flatMap((g) => g.links)
      .find((l) => location.pathname.startsWith(l.to));
    return activeLink ? activeLink.label : "Management System";
  };

  return (
    <div className="admin-shell">
      {/* Sidebar overlay for mobile */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            zIndex: 45,
            transition: "opacity 0.2s ease",
          }}
        />
      )}

      <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
          </div>
          {!collapsed && <span className="sidebar-title">GMS Control</span>}
        </div>

        <nav className="sidebar-nav">
          {groups.map((group) => {
            const accessibleLinks = group.links.filter(checkRoleAccess);
            if (accessibleLinks.length === 0) return null;

            return (
              <div className="nav-group" key={group.title}>
                <div className="nav-group-title">{group.title}</div>
                {accessibleLinks.map((link) => (
                  <NavLink
                    className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                    key={link.to}
                    to={link.to}
                    title={collapsed ? link.label : ""}
                  >
                    {link.icon}
                    {!collapsed && <span>{link.label}</span>}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout-btn" onClick={handleLogoutAction} title={collapsed ? "Đăng xuất" : ""}>
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            {!collapsed && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="header-left">
            <button className="sidebar-toggle" onClick={toggleSidebar} style={{ marginRight: "10px" }} title="Toggle Sidebar">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <button
              className="sidebar-toggle"
              onClick={toggleMobileSidebar}
              style={{ display: "none" }}
              title="Menu"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <h1>{getCurrentPageTitle()}</h1>
          </div>

          <div className="header-right">
            <div className="header-search" ref={searchRef}>
              <svg className="search-icon" viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Tìm kiếm hệ thống..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchDropdownOpen(true);
                }}
                onFocus={() => setSearchDropdownOpen(true)}
              />
              {searchDropdownOpen && searchQuery.trim() && (
                <div className="search-dropdown-results">
                  {loadingSearch && <div className="search-status-message">Đang tìm kiếm...</div>}
                  
                  {!loadingSearch &&
                    !searchResults.customers.length &&
                    !searchResults.vehicles.length &&
                    !searchResults.repairOrders.length &&
                    !searchResults.parts.length && (
                      <div className="search-status-message">Không tìm thấy kết quả nào.</div>
                    )}

                  {!loadingSearch && (
                    <>
                      {/* Customers Results */}
                      {searchResults.customers.length > 0 && (
                        <div className="search-results-section">
                          <div className="search-results-category">Khách hàng</div>
                          {searchResults.customers.map((c) => (
                            <div
                              key={c.id}
                              className="search-result-item"
                              onClick={() => {
                                navigate(`/admin/customers/${c.id}`);
                                setSearchQuery("");
                                setSearchDropdownOpen(false);
                              }}
                            >
                              <div className="search-item-title">{c.fullName}</div>
                              <div className="search-item-subtitle">{c.phone || "Không có SĐT"} - {c.email || "Không có Email"}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Vehicles Results */}
                      {searchResults.vehicles.length > 0 && (
                        <div className="search-results-section">
                          <div className="search-results-category">Phương tiện (Xe)</div>
                          {searchResults.vehicles.map((v) => (
                            <div
                              key={v.id}
                              className="search-result-item"
                              onClick={() => {
                                navigate(`/admin/vehicles/${v.id}`);
                                setSearchQuery("");
                                setSearchDropdownOpen(false);
                              }}
                            >
                              <div className="search-item-title">{v.licensePlate} ({v.brandName || "Không rõ hãng"})</div>
                              <div className="search-item-subtitle">Đời xe: {v.modelYear || "N/A"} - Số khung: {v.chassisNumber || "N/A"}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Repair Orders Results */}
                      {searchResults.repairOrders.length > 0 && (
                        <div className="search-results-section">
                          <div className="search-results-category">Phiếu sửa chữa</div>
                          {searchResults.repairOrders.map((ro) => (
                            <div
                              key={ro.id}
                              className="search-result-item"
                              onClick={() => {
                                navigate(`/admin/repair-orders/detail/${ro.id}`);
                                setSearchQuery("");
                                setSearchDropdownOpen(false);
                              }}
                            >
                              <div className="search-item-title">Phiếu #{ro.id} - {ro.customerName}</div>
                              <div className="search-item-subtitle">
                                Trạng thái: <span className="status-text">{ro.status}</span>
                                {ro.totalAmount !== undefined && ` - ${Number(ro.totalAmount).toLocaleString("vi-VN")}đ`}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Parts Results */}
                      {searchResults.parts.length > 0 && (
                        <div className="search-results-section">
                          <div className="search-results-category">Phụ tùng</div>
                          {searchResults.parts.map((p) => (
                            <div
                              key={p.id}
                              className="search-result-item"
                              onClick={() => {
                                navigate(`/admin/parts/edit/${p.id}`);
                                setSearchQuery("");
                                setSearchDropdownOpen(false);
                              }}
                            >
                              <div className="search-item-title">{p.partName}</div>
                              <div className="search-item-subtitle">Số lượng kho: {p.quantity} {p.unit} - Giá bán: {Number(p.salePrice || 0).toLocaleString("vi-VN")}đ</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="header-notifications" title="Thông báo" ref={notificationRef}>
              <button
                className={`notification-btn ${notificationsDropdownOpen ? "active" : ""}`}
                onClick={() => setNotificationsDropdownOpen(!notificationsDropdownOpen)}
              >
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {notifications.length > 0 && (
                  <span className="notification-badge">{notifications.length}</span>
                )}
              </button>

              {notificationsDropdownOpen && (
                <div className="notifications-dropdown">
                  <div className="notifications-header">
                    <span>Thông báo hệ thống</span>
                    {notifications.length > 0 && (
                      <button className="notifications-clear-btn" onClick={() => setNotifications([])}>
                        Xóa tất cả
                      </button>
                    )}
                  </div>
                  <div className="notifications-body">
                    {loadingNotifications && <div className="notifications-status">Đang tải...</div>}
                    
                    {!loadingNotifications && notifications.length === 0 ? (
                      <div className="notifications-empty">Không có thông báo mới nào</div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`notification-item ${n.type}`}
                          onClick={() => {
                            navigate(n.link);
                            setNotificationsDropdownOpen(false);
                          }}
                        >
                          <div className="notification-item-header">
                            <span className="notification-item-title">{n.title}</span>
                            <span className="notification-item-time">{n.time}</span>
                          </div>
                          <div className="notification-item-desc">{n.description}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="header-user-profile">
              <span className="header-welcome-message">
                <span className="welcome-prefix">Chào mừng trở lại,</span>
                <span className="header-user-fullname">{user?.fullName || user?.username || "Guest"}</span>
              </span>
            </div>
          </div>
        </header>

        <div className="content">
          <Outlet />
        </div>
      </main>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-toggle:nth-of-type(1) {
            display: none !important;
          }
          .sidebar-toggle:nth-of-type(2) {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  );
}

function AdminLayout() {
  return <AdminLayoutContent />;
}

export default AdminLayout;

