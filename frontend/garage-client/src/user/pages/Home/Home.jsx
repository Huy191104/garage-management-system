import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import repairServiceService from "../../../shared/services/repairServiceService";
import serviceCategoryService from "../../../shared/services/serviceCategoryService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import bannerService from "../../../shared/services/bannerService";
import promotionService from "../../../shared/services/promotionService";
import newsService from "../../../shared/services/newsService";
import { useToast } from "../../../shared/components/common/Toast";

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  // State
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [banners, setBanners] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [news, setNews] = useState([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [selectedPromoModal, setSelectedPromoModal] = useState(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingBrands, setLoadingBrands] = useState(true);
  const [trackingQuery, setTrackingQuery] = useState("");
  const [appPhone, setAppPhone] = useState("");
  const [appKey, setAppKey] = useState("");
  const [form, setForm] = useState({
    serviceId: "",
    date: "",
    time: ""
  });

  const fallbackServices = [
    { id: "1", serviceName: "Bảo dưỡng định kỳ" },
    { id: "2", serviceName: "Sửa chữa động cơ" },
    { id: "3", serviceName: "Lốp xe" },
    { id: "4", serviceName: "Thay dầu nhớt" },
    { id: "5", serviceName: "Hệ thống phanh" },
    { id: "6", serviceName: "Điều hòa" }
  ];

  const fallbackCategories = [
    { id: "1", name: "Bảo dưỡng định kỳ", description: "Kiểm tra tổng quát, bảo dưỡng theo tiêu chuẩn" },
    { id: "2", name: "Sửa chữa động cơ", description: "Chẩn đoán, sửa chữa động cơ chuyên sâu" },
    { id: "3", name: "Lốp xe", description: "Cân bằng, đảo lốp, thay lốp chính hãng" },
    { id: "4", name: "Thay dầu nhớt", description: "Thay dầu, lọc nhớt chính hãng" },
    { id: "5", name: "Hệ thống phanh", description: "Kiểm tra, bảo dưỡng phanh an toàn" },
    { id: "6", name: "Điều hòa", description: "Vệ sinh, nạp gas điều hòa" }
  ];

  const fallbackBrands = [
    { id: "1", name: "Toyota" },
    { id: "2", name: "Honda" },
    { id: "3", name: "Hyundai" },
    { id: "4", name: "Kia" },
    { id: "5", name: "Mazda" },
    { id: "6", name: "Ford" },
    { id: "7", name: "Mercedes-Benz" },
    { id: "8", name: "BMW" }
  ];

  const displayServices = services.length > 0 ? services : fallbackServices;

  // Load services for booking dropdown, categories, brands, banners and promotions
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [servicesRes, categoriesRes, brandsRes, bannersRes, promotionsRes, newsRes] = await Promise.all([
          repairServiceService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
          serviceCategoryService.getAll().catch(() => ({ data: { data: [] } })),
          vehicleBrandService.getAll().catch(() => ({ data: { data: [] } })),
          bannerService.getAll().catch(() => ({ data: { data: [] } })),
          promotionService.getAll().catch(() => ({ data: { data: [] } })),
          newsService.getActive().catch(() => ({ data: { data: [] } }))
        ]);
        setServices(servicesRes.data?.data || []);
        setCategories(categoriesRes.data?.data || []);
        setBrands(brandsRes.data?.data || []);
        
        const activeBanners = (bannersRes.data?.data || [])
          .filter(b => b.status === "ACTIVE")
          .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
        setBanners(activeBanners);

        const activePromotions = (promotionsRes.data?.data || [])
          .filter(p => p.status === "ACTIVE");
        setPromotions(activePromotions);

        setNews(newsRes.data?.data || []);
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu trang chủ:", err);
      } finally {
        setLoadingServices(false);
        setLoadingCategories(false);
        setLoadingBrands(false);
        setLoadingNews(false);
      }
    };
    fetchHomeData();
  }, []);

  const displayBanners = banners.length > 0 ? banners : [
    {
      id: "default-1",
      title: "Garage uy tín - Dịch vụ chuyên nghiệp",
      imageUrl: "/yellow_sports_car.png",
      buttonText: "Đặt lịch ngay",
      buttonLink: "/booking"
    }
  ];

  const fallbackPromotions = [
    {
      id: "f1",
      title: "Giảm 20% thay dầu nhớt",
      discountPercentage: 20,
      imageUrl: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=400&auto=format&fit=crop",
      endDate: "2026-06-30"
    },
    {
      id: "f2",
      title: "Giảm 15% hệ thống phanh",
      discountPercentage: 15,
      imageUrl: "https://images.unsplash.com/photo-1554223140-896e43e59c6e?q=80&w=400&auto=format&fit=crop",
      endDate: "2026-06-30"
    },
    {
      id: "f3",
      title: "Giảm 10% ắc quy",
      discountPercentage: 10,
      imageUrl: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=400&auto=format&fit=crop",
      endDate: "2026-06-30"
    },
    {
      id: "f4",
      title: "Giảm 20% rửa xe",
      discountPercentage: 20,
      imageUrl: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?q=80&w=400&auto=format&fit=crop",
      endDate: "2026-06-30"
    }
  ];

  const displayPromotions = promotions.length > 0 ? promotions : fallbackPromotions;

  // Auto-slide transition effect
  useEffect(() => {
    if (displayBanners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % displayBanners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [displayBanners]);

  const renderBannerTitle = (titleString) => {
    if (!titleString) return null;
    const parts = titleString.split(" - ");
    if (parts.length > 1) {
      return (
        <>
          {parts[0]} <br />
          <span className="highlight-gradient">{parts.slice(1).join(" - ")}</span>
        </>
      );
    }
    return titleString;
  };

  // Handle hash scrolling on page load/hash change
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth" });
        }, 100);
      }
    }
  }, [location]);

  const handleInputChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleQuickTrackSubmit = (e) => {
    e.preventDefault();
    if (!trackingQuery.trim()) {
      showToast("Lưu ý", "Vui lòng nhập biển số xe hoặc mã phiếu.", "warning");
      return;
    }
    navigate(`/repair-tracking?plate=${encodeURIComponent(trackingQuery.trim())}`);
  };

  const handleAppointmentTrackSubmit = (e) => {
    e.preventDefault();
    if (!appPhone.trim() || !appKey.trim()) {
      showToast("Lưu ý", "Vui lòng nhập đầy đủ Số điện thoại và Mã lịch/Biển số.", "warning");
      return;
    }
    navigate(`/appointment-tracking?phone=${encodeURIComponent(appPhone.trim())}&key=${encodeURIComponent(appKey.trim())}`);
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    showToast("Thành công", `Đã sao chép mã giảm giá: ${code}`, "success");
  };

  // Helper to find service ID by name patterns (for service card quick booking/viewing details)
  const handleServiceCardClick = (serviceKeyword) => {
    const matched = services.find(s =>
      s.serviceName?.toLowerCase().includes(serviceKeyword.toLowerCase())
    );
    if (matched) {
      navigate(`/services/${matched.id}`);
    } else {
      navigate("/services");
    }
  };

  const getServiceIconInfo = (name) => {
    const serviceNameLower = name?.toLowerCase() || "";
    if (serviceNameLower.includes("bảo dưỡng")) {
      return {
        className: "wrench-icon",
        icon: (
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
          </svg>
        )
      };
    }
    if (serviceNameLower.includes("sửa chữa") || serviceNameLower.includes("động cơ") || serviceNameLower.includes("hộp số")) {
      return {
        className: "engine-icon",
        icon: (
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <path d="M9 9h6v6H9z" />
            <line x1="9" y1="1" x2="9" y2="3" />
            <line x1="15" y1="1" x2="15" y2="3" />
          </svg>
        )
      };
    }
    if (serviceNameLower.includes("lốp") || serviceNameLower.includes("mâm") || serviceNameLower.includes("vỏ") || serviceNameLower.includes("bánh")) {
      return {
        className: "tire-icon",
        icon: (
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <line x1="12" y1="2" x2="12" y2="6" />
            <line x1="12" y1="18" x2="12" y2="22" />
            <line x1="2" y1="12" x2="6" y2="12" />
            <line x1="18" y1="12" x2="22" y2="12" />
          </svg>
        )
      };
    }
    if (serviceNameLower.includes("dầu") || serviceNameLower.includes("nhớt") || serviceNameLower.includes("lọc")) {
      return {
        className: "oil-icon",
        icon: (
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        )
      };
    }
    if (serviceNameLower.includes("phanh") || serviceNameLower.includes("thắng")) {
      return {
        className: "brake-icon",
        icon: (
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v12M6 12h12" />
          </svg>
        )
      };
    }
    if (serviceNameLower.includes("điều hòa") || serviceNameLower.includes("lạnh") || serviceNameLower.includes("máy lạnh") || serviceNameLower.includes("ac")) {
      return {
        className: "ac-icon",
        icon: (
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
            <path d="M9.59 4.59A2 2 0 1 1 11 8H2m12.41 11.41A2 2 0 1 1 13 16h9" />
            <path d="M8 12h8" />
          </svg>
        )
      };
    }
    return {
      className: "other-icon",
      icon: (
        <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9C2 11.3 2 11.6 2 12v4c0 .6.4 1 1 1h2" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      )
    };
  };

  return (
    <div className="home-portal-page">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-grid-container">

          {/* Left Hero Content */}
          <div className="hero-left-content">
            <span className="hero-eyebrow">Hệ thống chăm sóc xe toàn diện</span>
            <h1 className="hero-main-title">
              Garage uy tín <br />
              <span className="highlight-gradient">Dịch vụ chuyên nghiệp</span>
            </h1>
            <p className="hero-sub-desc">
              Chăm sóc xe toàn diện – An tâm trên mọi hành trình <br />
              Đội ngũ kỹ thuật viên giàu kinh nghiệm, trang thiết bị hiện đại.
            </p>

            <div className="hero-bullets">
              <div className="bullet-item">
                <span className="bullet-icon-wrapper">
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </span>
                <div className="bullet-text">
                  <strong>Bảo hành uy tín</strong>
                  <span>Cam kết chất lượng</span>
                </div>
              </div>

              <div className="bullet-item">
                <span className="bullet-icon-wrapper">
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </span>
                <div className="bullet-text">
                  <strong>Đặt lịch nhanh chóng</strong>
                  <span>Tiết kiệm thời gian</span>
                </div>
              </div>

              <div className="bullet-item">
                <span className="bullet-icon-wrapper">
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                </span>
                <div className="bullet-text">
                  <strong>Giá cả minh bạch</strong>
                  <span>Không phát sinh chi phí</span>
                </div>
              </div>
            </div>

            <div className="hero-actions">
              <Link to="/booking" className="btn-hero-yellow">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: "8px" }}>
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                Đặt lịch ngay
              </Link>
              <Link to="/services" className="btn-hero-outline">
                Xem dịch vụ
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginLeft: "8px" }}>
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Center Image Component */}
          <div className="hero-center-car fade-in-slide" key={`car-${currentSlide}`}>
            <Link to={displayBanners[currentSlide].buttonLink || "/booking"} style={{ display: "block", cursor: "pointer", width: "100%", textAlign: "center" }}>
              <img src={displayBanners[currentSlide].imageUrl || "/yellow_sports_car.png"} alt={displayBanners[currentSlide].title} className="car-image" />
            </Link>
            <div className="carousel-indicator-dots">
              {displayBanners.map((b, index) => (
                <span
                  key={b.id || index}
                  className={`dot ${index === currentSlide ? "active" : ""}`}
                  onClick={() => setCurrentSlide(index)}
                  style={{ cursor: "pointer" }}
                ></span>
              ))}
            </div>
          </div>

          {/* Right Glassmorphic Form - Dual Tracker */}
          <div className="hero-right-form" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            
            {/* Form 1: Tra cứu lịch hẹn */}
            <form onSubmit={handleAppointmentTrackSubmit} className="glass-booking-card" style={{ padding: "18px 24px" }}>
              <div className="card-header" style={{ marginBottom: "12px", display: "flex", alignItems: "flex-start", gap: "12px" }}>
                <div className="calendar-icon-container" style={{ marginTop: "3px" }}>
                  <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0 }}>TRA CỨU LỊCH HẸN</h3>
                  <p style={{ fontSize: "11.5px", color: "#8c96a3", margin: "4px 0 0 0", lineHeight: "1.4", fontWeight: 400, textAlign: "left" }}>
                    Theo dõi, cập nhật thông tin thời gian hoặc hủy lịch đặt hẹn của bạn.
                  </p>
                </div>
              </div>

              <div className="glass-fields-wrapper" style={{ gap: "10px" }}>
                <div className="glass-field">
                  <label>Số điện thoại đặt hẹn *</label>
                  <input
                    type="tel"
                    placeholder="Nhập số điện thoại..."
                    value={appPhone}
                    onChange={(e) => setAppPhone(e.target.value)}
                    required
                  />
                </div>
                <div className="glass-field" style={{ marginTop: "6px" }}>
                  <label>Mã lịch hẹn hoặc Biển số xe *</label>
                  <input
                    type="text"
                    placeholder="Mã lịch hẹn hoặc biển số xe..."
                    value={appKey}
                    onChange={(e) => setAppKey(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-glass-submit" style={{ marginTop: "12px" }}>
                Tra cứu lịch hẹn
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" style={{ marginLeft: "8px" }}>
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </form>

            {/* Form 2: Tra cứu tiến độ sửa chữa */}
            <form onSubmit={handleQuickTrackSubmit} className="glass-booking-card" style={{ padding: "18px 24px" }}>
              <div className="card-header" style={{ marginBottom: "12px", display: "flex", alignItems: "flex-start", gap: "12px" }}>
                <div className="calendar-icon-container" style={{ marginTop: "3px" }}>
                  <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <div>
                  <h3 style={{ margin: 0 }}>TRA CỨU TIẾN ĐỘ</h3>
                  <p style={{ fontSize: "11.5px", color: "#8c96a3", margin: "4px 0 0 0", lineHeight: "1.4", fontWeight: 400, textAlign: "left" }}>
                    Theo dõi tiến độ dịch vụ sửa chữa, phụ tùng và trạng thái xuất hóa đơn xe.
                  </p>
                </div>
              </div>

              <div className="glass-fields-wrapper" style={{ gap: "10px" }}>
                <div className="glass-field">
                  <label>Biển số xe / Mã phiếu sửa chữa</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 30A-12345 hoặc 25"
                    value={trackingQuery}
                    onChange={(e) => setTrackingQuery(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-glass-submit" style={{ marginTop: "12px" }}>
                Tra cứu tiến độ
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" style={{ marginLeft: "8px" }}>
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </form>
          </div>

        </div>
      </section>

      {/* Service Cards Categories */}
      <section id="pricing" className="home-services-categories">
        <div className="home-container">
          <div className="categories-header-wrapper">
            <span className="categories-eyebrow">DANH MỤC DỊCH VỤ</span>
            <h2 className="categories-section-title">Dịch vụ của chúng tôi</h2>
            <p className="categories-section-subtitle">
              GMS mang đến hệ thống dịch vụ sửa chữa, bảo dưỡng và chăm sóc xe toàn diện chuyên nghiệp. Hãy chọn dịch vụ phù hợp với nhu cầu của bạn dưới đây:
            </p>
          </div>
          <div className="services-grid-layout">
            {loadingCategories ? (
              <div className="services-loading-portal" style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", color: "#94a3b8" }}>
                <p>Đang tải danh mục dịch vụ...</p>
              </div>
            ) : (
              <>
                {(categories.length > 0 ? categories.slice(0, 6) : fallbackCategories).map((category) => {
                  const iconInfo = getServiceIconInfo(category.name);
                  return (
                    <div
                      key={category.id}
                      className="service-icon-card"
                      onClick={() => navigate(`/services?category=${encodeURIComponent(category.name || String(category.id))}`)}
                    >
                      <div className={`service-card-icon-wrapper ${iconInfo.className}`}>
                        {iconInfo.icon}
                      </div>
                      <h4>{category.name}</h4>
                      <p>{category.description || "Chăm sóc và sửa chữa chuyên nghiệp theo tiêu chuẩn."}</p>
                    </div>
                  );
                })}

                {/* Other/More services card */}
                <div className="service-icon-card" onClick={() => navigate("/services")}>
                  <div className="service-card-icon-wrapper other-icon">
                    <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                      <circle cx="12" cy="12" r="1" />
                      <circle cx="19" cy="12" r="1" />
                      <circle cx="5" cy="12" r="1" />
                    </svg>
                  </div>
                  <h4>Khác</h4>
                  <p>Nhiều dịch vụ khác cho xe của bạn</p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="why-choose-gms">
        <div className="why-title-row">
          <span className="why-eyebrow">LÝ DO CHỌN CHÚNG TÔI</span>
          <h2>VÌ SAO CHỌN <span className="text-orange">GMS</span>?</h2>
        </div>

        <div className="why-grid">
          <div className="why-item">
            <div className="why-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="why-desc">
              <h4>Kỹ thuật viên chuyên nghiệp</h4>
              <p>Đội ngũ giàu kinh nghiệm, được đào tạo bài bản</p>
            </div>
          </div>

          <div className="why-item">
            <div className="why-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <rect x="2" y="2" width="20" height="20" rx="2" />
                <path d="M12 18h.01M8 14h8M12 6v4" />
              </svg>
            </div>
            <div className="why-desc">
              <h4>Trang thiết bị hiện đại</h4>
              <p>Máy móc công nghệ cao, chẩn đoán lỗi chuẩn hãng</p>
            </div>
          </div>

          <div className="why-item">
            <div className="why-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div className="why-desc">
              <h4>Phụ tùng chính hãng</h4>
              <p>Cam kết phụ tùng chính hãng, chất lượng cao</p>
            </div>
          </div>

          <div className="why-item">
            <div className="why-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <div className="why-desc">
              <h4>Quy trình minh bạch</h4>
              <p>Báo giá rõ ràng, không phát sinh chi phí phát sinh</p>
            </div>
          </div>

          <div className="why-item">
            <div className="why-icon">
              <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div className="why-desc">
              <h4>Hỗ trợ tận tâm</h4>
              <p>Tư vấn tận tình, hỗ trợ sau dịch vụ 24/7</p>
            </div>
          </div>
        </div>
      </section>

      {/* Work Process Section */}
      <section className="home-work-process">
        <div className="home-container">
          <div className="process-section-header" style={{ textAlign: "center", marginBottom: "50px" }}>
            <span className="process-eyebrow">ĐƠN GIẢN & MINH BẠCH</span>
            <h2 className="process-section-title">Quy trình <span className="text-orange">5 bước</span> đơn giản</h2>
            <p className="process-section-subtitle">
              Từ lúc đặt lịch đến khi nhận xe — mọi bước đều rõ ràng, minh bạch
            </p>
          </div>

          <div className="process-timeline-wrapper">
            <div className="timeline-line"></div>
            <div className="timeline-line-active"></div>

            <div className="timeline-steps">
              {/* Step 1 */}
              <div className="timeline-step active completed">
                <div className="step-circle">
                  1
                  <span className="check-badge-icon">
                    <svg viewBox="0 0 24 24" width="10" height="10" stroke="white" strokeWidth="4" fill="none">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                </div>
                <h4 className="step-title">Đặt lịch hẹn</h4>
                <p className="step-desc">Online hoặc gọi hotline 1900 1234 để đặt lịch nhanh</p>
              </div>

              {/* Step 2 */}
              <div className="timeline-step active completed">
                <div className="step-circle">
                  2
                  <span className="check-badge-icon">
                    <svg viewBox="0 0 24 24" width="10" height="10" stroke="white" strokeWidth="4" fill="none">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                </div>
                <h4 className="step-title">Tiếp nhận xe</h4>
                <p className="step-desc">KTV kiểm tra tổng quát và ghi nhận tình trạng xe</p>
              </div>

              {/* Step 3 */}
              <div className="timeline-step active">
                <div className="step-circle">3</div>
                <h4 className="step-title">Báo giá & xác nhận</h4>
                <p className="step-desc">Báo giá chi tiết trước khi thực hiện, khách hàng duyệt</p>
              </div>

              {/* Step 4 */}
              <div className="timeline-step disabled">
                <div className="step-circle">4</div>
                <h4 className="step-title">Sửa chữa & bảo dưỡng</h4>
                <p className="step-desc">KTV thực hiện, cập nhật tiến độ qua app/SMS</p>
              </div>

              {/* Step 5 */}
              <div className="timeline-step disabled">
                <div className="step-circle">5</div>
                <h4 className="step-title">Bàn giao & bảo hành</h4>
                <p className="step-desc">Kiểm tra lại, xuất hóa đơn, bàn giao xe kèm phiếu bảo hành</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      <section id="promotions" className="home-promotions">
        <div className="home-container">
          <div className="promotions-header">
            <h2>KHUYẾN MÃI NỔI BẬT</h2>
            <Link to="/services" className="btn-view-all-promo">
              Xem tất cả
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginLeft: "6px" }}>
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>

          <div className="promotions-grid">
            {displayPromotions.slice(0, 4).map((promo, index) => {
              const discountVal = promo.discountPercentage || 10;
              const formattedDate = promo.endDate 
                ? new Date(promo.endDate).toLocaleDateString("vi-VN") 
                : "30/06/2026";
              
              const handlePromoClick = () => {
                setSelectedPromoModal(promo);
              };

              return (
                <div key={promo.id || index} className="promo-card" onClick={handlePromoClick} style={{ cursor: "pointer" }}>
                  <div className="promo-image-wrapper">
                    <img src={promo.imageUrl || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=400&auto=format&fit=crop"} alt={promo.title} />
                    <span className="discount-tag">-{discountVal}%</span>
                  </div>
                  <div className="promo-body">
                    <h3>{promo.title}</h3>
                    <p className="promo-date">Áp dụng đến {formattedDate}</p>
                    <button className="btn-promo-details" style={{ pointerEvents: "none" }}>
                      Xem chi tiết
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest News Section */}
      <section className="home-latest-news">
        <div className="home-container">
          <div className="news-section-header">
            <div>
              <span className="news-eyebrow">TIN TỨC & SỰ KIỆN</span>
              <h2 className="news-section-title">Bài viết mới nhất</h2>
            </div>
            <Link to="/news" className="btn-view-all-news">
              Xem tất cả
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginLeft: "6px" }}>
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>

          {loadingNews ? (
            <div className="news-loading-home" style={{ textAlign: "center", padding: "40px", color: "#94a3b8" }}>
              Đang tải tin tức...
            </div>
          ) : news.length === 0 ? (
            <div className="news-empty-home" style={{ textAlign: "center", padding: "40px", color: "#64748b" }}>
              Chưa có bài viết tin tức nào được đăng.
            </div>
          ) : (
            <div className="news-home-grid">
              {news.slice(0, 3).map((item) => (
                <Link key={item.id} to={`/news/${item.slug || item.id}`} className="news-home-card">
                  <div className="news-home-img-wrapper">
                    {item.image ? (
                      <img src={item.image} alt={item.title} />
                    ) : (
                      <div className="news-home-img-placeholder">
                        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="1.5" fill="none">
                          <rect x="3" y="3" width="18" height="18" rx="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
                        </svg>
                      </div>
                    )}
                    {item.categoryName && (
                      <span className="news-home-cat-badge">{item.categoryName}</span>
                    )}
                  </div>
                  <div className="news-home-body">
                    <div className="news-home-meta">
                      <span>
                        <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginRight: "4px" }}>
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                      </span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.content ? item.content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&[^;]+;/g, "").slice(0, 85) + "..." : "Chi tiết bài viết xem tại đây..."}</p>
                    <span className="news-home-readmore">
                      Đọc thêm
                      <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2.5" fill="none">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Supported Brands Section */}
      <section className="home-supported-brands">
        <div className="home-container">
          <div className="brands-section-header" style={{ textAlign: "center", marginBottom: "40px" }}>
            <span className="brands-eyebrow">HÃNG XE HỢP TÁC</span>
            <h2 className="brands-section-title">Thương hiệu ô tô hỗ trợ</h2>
            <p className="brands-section-subtitle">
              GMS tự hào mang đến dịch vụ sửa chữa và chăm sóc chuyên nghiệp cho các dòng xe phổ thông lẫn xe sang.
            </p>
          </div>

          <div className="home-brands-grid">
            {(brands.length > 0 ? brands.slice(0, 8) : fallbackBrands).map((brand) => (
              <div key={brand.id} className="home-brand-card">
                <div className="home-brand-logo-wrapper">
                  {brand.imageUrl ? (
                    <img src={brand.imageUrl} alt={brand.name} className="home-brand-logo" />
                  ) : (
                    <div className="home-brand-initial">
                      {(brand.name || "?").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <h4>{brand.name}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="home-testimonials">
        <div className="home-container">
          <div className="testimonials-section-header">
            <span className="testimonials-eyebrow">KHÁCH HÀNG NÓI GÌ</span>
            <h2 className="testimonials-section-title">Đánh giá từ khách hàng thực tế</h2>
            <p className="testimonials-section-subtitle">
              Hơn 15.000 khách hàng đã tin tưởng sử dụng dịch vụ của GMS
            </p>
          </div>

          {/* Rating Summary Card */}
          <div className="rating-summary-card">
            <div className="summary-rating-num">4.9</div>
            <div className="summary-stars-details">
              <div className="stars-row">★★★★★</div>
              <div className="summary-counts">Dựa trên 2.847 đánh giá</div>
              <div className="summary-sources">Google • Facebook • Zalo</div>
            </div>
          </div>

          <div className="testimonials-grid">
            {/* Review 1 */}
            <div className="testimonial-card">
              <span className="quote-icon">”</span>
              <div className="testimonial-header">
                <div className="testimonial-avatar" style={{ backgroundColor: "#8c564b" }}>
                  TH
                </div>
                <div className="testimonial-user-info">
                  <h4>Trần Văn Hùng</h4>
                  <span>Toyota Camry 2022</span>
                </div>
              </div>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">
                Dịch vụ cực kỳ chuyên nghiệp, nhân viên tư vấn tận tình, báo giá minh bạch trước khi sửa. Xe xong đúng hẹn, chạy ngon hơn hẳn!
              </p>
              <div className="testimonial-badge-wrapper">
                <span className="testimonial-badge">Bảo dưỡng định kỳ</span>
              </div>
            </div>

            {/* Review 2 */}
            <div className="testimonial-card">
              <span className="quote-icon">”</span>
              <div className="testimonial-header">
                <div className="testimonial-avatar" style={{ backgroundColor: "#2ca02c" }}>
                  LM
                </div>
                <div className="testimonial-user-info">
                  <h4>Lê Thị Mai</h4>
                  <span>Honda CR-V 2021</span>
                </div>
              </div>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">
                Đặt lịch online dễ dàng, đến nơi được tiếp đón nhanh chóng. Thợ sửa chữa hệ thống phanh cẩn thận, giải thích rõ từng bước. Rất hài lòng!
              </p>
              <div className="testimonial-badge-wrapper">
                <span className="testimonial-badge">Hệ thống phanh</span>
              </div>
            </div>

            {/* Review 3 */}
            <div className="testimonial-card">
              <span className="quote-icon">”</span>
              <div className="testimonial-header">
                <div className="testimonial-avatar" style={{ backgroundColor: "#1f77b4" }}>
                  PA
                </div>
                <div className="testimonial-user-info">
                  <h4>Phạm Đức Anh</h4>
                  <span>Mazda CX-5 2023</span>
                </div>
              </div>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">
                Giá cả hợp lý, phụ tùng chính hãng có tem bảo hành. Lần sau sẽ quay lại. Chỉ tiếc chờ hơi lâu do đông khách.
              </p>
              <div className="testimonial-badge-wrapper">
                <span className="testimonial-badge">Điều hòa ô tô</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Banner */}
      <section className="stats-banner-slant">
        <div className="slant-container">

          <div className="stats-grid-cols">
            <div className="stat-box">
              <div className="stat-icon-wrapper">
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div className="stat-info">
                <h3>10+</h3>
                <p>Năm kinh nghiệm</p>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper">
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                </svg>
              </div>
              <div className="stat-info">
                <h3>15K+</h3>
                <p>Khách hàng tin tưởng</p>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper">
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              </div>
              <div className="stat-info">
                <h3>20+</h3>
                <p>Kỹ thuật viên chuyên nghiệp</p>
              </div>
            </div>

            <div className="stat-box">
              <div className="stat-icon-wrapper">
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
                  <rect x="2" y="2" width="20" height="20" rx="2" />
                  <path d="M12 18h.01M8 14h8" />
                </svg>
              </div>
              <div className="stat-info">
                <h3>5K+</h3>
                <p>Xe được chăm sóc mỗi tháng</p>
              </div>
            </div>
          </div>

          <div className="consult-wrapper" id="news">
            <div className="consult-avatar-container">
              {/* Mechanic Avatar cutout */}
              <img src="https://images.unsplash.com/photo-1578844251758-2f71da64c96f?q=80&w=200&auto=format&fit=crop" alt="Consultant avatar" className="avatar-img" />
            </div>
            <div className="consult-desc">
              <h4>Cần tư vấn ngay?</h4>
              <p>Đội ngũ chuyên viên sẵn sàng hỗ trợ bạn!</p>
            </div>
            <div className="consult-actions" style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <a href="tel:19001234" className="btn-call-now">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style={{ marginRight: "6px" }}>
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Liên hệ ngay
              </a>
              <Link to="/booking" className="btn-stats-booking">
                Đặt lịch ngay
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: "6px" }}>
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Promotion Details Modal */}
      {selectedPromoModal && (
        <div 
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px"
          }}
          onClick={() => setSelectedPromoModal(null)}
        >
          <div 
            style={{
              backgroundColor: "#1c2130",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderRadius: "var(--radius-lg)",
              width: "100%",
              maxWidth: "500px",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.3)",
              overflow: "hidden"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image Header */}
            <div style={{ position: "relative", height: "200px", width: "100%", overflow: "hidden" }}>
              <img 
                src={selectedPromoModal.imageUrl || "https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=400&auto=format&fit=crop"} 
                alt={selectedPromoModal.title} 
                style={{ width: "100%", height: "100%", objectFit: "cover" }} 
              />
              <span className="discount-tag">-{selectedPromoModal.discountPercentage || 10}%</span>
              <button 
                onClick={() => setSelectedPromoModal(null)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  background: "rgba(0,0,0,0.5)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "50%",
                  width: "30px",
                  height: "30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: "16px",
                  fontWeight: "bold",
                  zIndex: 10
                }}
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: "24px", color: "#fff", textAlign: "left" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, margin: "0 0 10px 0", color: "#fff", lineHeight: "1.3" }}>
                {selectedPromoModal.title}
              </h2>
              
              <div style={{ display: "flex", gap: "10px", fontSize: "12px", color: "#94a3b8", marginBottom: "16px" }}>
                <span>Bắt đầu: {selectedPromoModal.startDate ? new Date(selectedPromoModal.startDate).toLocaleDateString("vi-VN") : "N/A"}</span>
                •
                <span>Kết thúc: {selectedPromoModal.endDate ? new Date(selectedPromoModal.endDate).toLocaleDateString("vi-VN") : "N/A"}</span>
              </div>

              <p style={{ fontSize: "14px", color: "#cbd5e1", lineHeight: "1.6", margin: "0 0 24px 0" }}>
                {selectedPromoModal.description || "Chương trình ưu đãi giảm giá đặc biệt dành cho khách hàng sử dụng dịch vụ tại GMS Garage."}
              </p>

              {/* Promo Code Copy Row */}
              <div style={{ 
                background: "rgba(255, 106, 26, 0.08)", 
                border: "1.5px dashed var(--primary)", 
                borderRadius: "var(--radius-md)", 
                padding: "16px", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "space-between",
                gap: "15px"
              }}>
                <div>
                  <span style={{ fontSize: "11px", color: "#94a3b8", display: "block", textTransform: "uppercase", fontWeight: 600, marginBottom: "4px" }}>Mã giảm giá áp dụng</span>
                  <strong style={{ fontSize: "20px", fontFamily: "monospace", color: "var(--primary)", letterSpacing: "1px" }}>
                    {selectedPromoModal.code || "GMS2026"}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(selectedPromoModal.code || "GMS2026")}
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "#fff",
                    border: "none",
                    padding: "10px 18px",
                    borderRadius: "var(--radius-md)",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "opacity 0.2s"
                  }}
                >
                  Sao chép mã
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .home-portal-page {
          display: flex;
          flex-direction: column;
          font-family: 'Inter', sans-serif;
          background-color: #0b0d10;
          color: #fff;
          overflow-x: hidden;
        }

        /* Hero section layout */
        .hero-section {
          position: relative;
          background: linear-gradient(135deg, #0f1115 0%, #15181f 50%, #0a0b0d 100%);
          min-height: 600px;
          padding: 80px 24px;
          display: flex;
          align-items: center;
        }
        .hero-section::before {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(255, 106, 26, 0.15) 0%, rgba(0,0,0,0) 70%);
          top: -50px;
          left: -50px;
          pointer-events: none;
        }
        .hero-section::after {
          content: '';
          position: absolute;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(147, 51, 234, 0.1) 0%, rgba(0,0,0,0) 70%);
          bottom: -100px;
          right: -100px;
          pointer-events: none;
        }
        .hero-overlay {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 70% 50%, rgba(13, 17, 23, 0) 0%, rgba(10, 13, 16, 0.8) 100%);
          z-index: 1;
        }
        .hero-grid-container {
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr 1.3fr 1fr;
          gap: 50px; /* increased gap to push tracker sidebar and left text further away */
          align-items: center;
          position: relative;
          z-index: 2;
        }
        @media (max-width: 1024px) {
          .hero-grid-container {
            grid-template-columns: 1fr;
            gap: 50px;
          }
          .hero-center-car {
            order: 3;
            max-width: 500px;
            margin: 0 auto;
          }
        }

        /* Left Hero Content */
        .hero-left-content {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .hero-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: -12px;
        }
        .hero-main-title {
          font-size: 46px;
          font-weight: 900;
          line-height: 1.2;
          letter-spacing: -1px;
          color: #fff;
        }
        .highlight-gradient {
          background: linear-gradient(90deg, #ff8c3a 0%, #ff6a1a 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero-sub-desc {
          font-size: 15px;
          color: #94a3b8;
          line-height: 1.6;
        }
        .hero-bullets {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .bullet-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .bullet-icon-wrapper {
          width: 28px;
          height: 28px;
          background: rgba(255, 106, 26, 0.15);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          flex-shrink: 0;
          box-shadow: 0 0 8px rgba(255, 106, 26, 0.2);
        }
        .bullet-text {
          display: flex;
          flex-direction: column;
          line-height: 1.3;
        }
        .bullet-text strong {
          font-size: 14px;
          color: #f1f5f9;
        }
        .bullet-text span {
          font-size: 12px;
          color: #64748b;
        }
        .hero-actions {
          display: flex;
          gap: 16px;
          margin-top: 10px;
        }
        .btn-hero-yellow {
          background: var(--primary);
          color: #fff;
          font-weight: 700;
          font-size: 14px;
          padding: 12px 28px;
          border-radius: 30px;
          text-decoration: none;
          display: flex;
          align-items: center;
          transition: all 0.3s ease;
          border: none;
          box-shadow: 0 4px 15px rgba(255, 106, 26, 0.35);
        }
        .btn-hero-yellow:hover {
          background: var(--primary-hover);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(255, 106, 26, 0.5);
        }
        .btn-hero-outline {
          background: transparent;
          color: #fff;
          font-weight: 700;
          font-size: 14px;
          padding: 12px 28px;
          border-radius: 30px;
          text-decoration: none;
          display: flex;
          align-items: center;
          border: 1.5px solid rgba(255, 255, 255, 0.2);
          transition: all 0.3s ease;
        }
        .btn-hero-outline:hover {
          border-color: #fff;
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-2px);
        }

        /* Center Car Section */
        .hero-center-car {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          z-index: 2;
        }
        .car-image {
          width: 105%; /* fits middle column perfectly with excellent safety gap */
          max-width: 550px; /* scaled to provide perfect separation from sidebars */
          height: auto;
          z-index: 2;
          filter: drop-shadow(0 20px 30px rgba(0,0,0,0.7)) drop-shadow(0 0 25px rgba(255, 106, 26, 0.15));
          animation: hover-slow 6s ease-in-out infinite;
        }
        @keyframes hover-slow {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        .carousel-indicator-dots {
          display: flex;
          gap: 8px;
          margin-top: 24px;
          z-index: 2;
        }
        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: rgba(255,255,255,0.25);
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .dot.active {
          background: var(--primary);
          width: 20px;
          border-radius: 4px;
          box-shadow: 0 0 6px var(--primary);
        }

        /* Glassmorphic Form - Separated from dark bg with distinct border and glow */
        .hero-right-form {
          display: flex;
          justify-content: flex-end;
        }
        .glass-booking-card {
          background: rgba(10, 12, 16, 0.6);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 2px solid rgba(255, 106, 26, 0.4);
          border-radius: var(--radius-xl);
          padding: 24px;
          width: 100%;
          max-width: 340px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 15px rgba(255, 106, 26, 0.15);
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .glass-booking-card .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 12px;
        }
        .calendar-icon-container {
          background: var(--primary);
          color: #fff;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 10px rgba(255, 106, 26, 0.4);
        }
        .glass-booking-card h3 {
          font-size: 16px;
          font-weight: 800;
          letter-spacing: 0.5px;
          color: #fff;
        }
        .glass-fields-wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .glass-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .glass-field label {
          font-size: 11px;
          font-weight: 600;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .glass-field select, .glass-field input {
          width: 100%;
          background: rgba(0, 0, 0, 0.3);
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          padding: 10px 12px;
          color: #fff;
          font-size: 13px;
          outline: none;
          transition: all 0.3s ease;
          box-sizing: border-box;
        }
        .glass-field select:focus, .glass-field input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 8px rgba(255, 106, 26, 0.3);
          background: rgba(0, 0, 0, 0.5);
        }
        .glass-field select option {
          background: #0f1115;
          color: #fff;
        }
        .btn-glass-submit {
          width: 100%;
          background: var(--primary);
          color: #fff;
          border: none;
          padding: 12px;
          font-size: 14px;
          font-weight: 700;
          border-radius: var(--radius-md);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(255, 106, 26, 0.3);
        }
        .btn-glass-submit:hover {
          background: var(--primary-hover);
          box-shadow: 0 6px 20px rgba(255, 106, 26, 0.5);
          transform: translateY(-1px);
        }

        /* Service category section - Dark background */
        .home-services-categories {
          background: #131722; /* different dark background */
          padding: 70px 24px;
        }
        .categories-header-wrapper {
          text-align: center;
          margin-bottom: 45px;
        }
        .categories-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 8px;
        }
        .categories-section-title {
          font-size: 24px;
          font-weight: 900;
          letter-spacing: 0.5px;
          color: #ffffff;
          margin-bottom: 12px;
          position: relative;
          display: inline-block;
        }
        .categories-section-title::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 40px;
          height: 3px;
          background: var(--primary);
        }
        .categories-section-subtitle {
          font-size: 14px;
          color: #94a3b8;
          max-width: 700px;
          margin: 16px auto 0 auto;
          line-height: 1.6;
        }
        
        .home-container {
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
        }
        .services-grid-layout {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 15px;
        }
        @media (max-width: 1200px) {
          .services-grid-layout {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        @media (max-width: 768px) {
          .services-grid-layout {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 480px) {
          .services-grid-layout {
            grid-template-columns: 1fr;
          }
        }
        /* Service icon card - dark mode styled */
        .service-icon-card {
          background: #1c2130;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          padding: 24px 16px;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .service-icon-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
          border-color: rgba(255, 106, 26, 0.4);
          background: #232a3d;
        }
        .service-card-icon-wrapper {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }
        /* Specific icon colors with better visibility on dark */
        .wrench-icon { background: rgba(59, 130, 246, 0.15); color: #3b82f6; }
        .engine-icon { background: rgba(16, 185, 129, 0.15); color: #10b981; }
        .tire-icon { background: rgba(139, 92, 246, 0.15); color: #8b5cf6; }
        .oil-icon { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
        .brake-icon { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
        .ac-icon { background: rgba(6, 182, 212, 0.15); color: #06b6d4; }
        .other-icon { background: rgba(100, 116, 139, 0.15); color: #94a3b8; }

        .service-icon-card:hover .service-card-icon-wrapper {
          transform: scale(1.1);
        }
        .service-icon-card h4 {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
          line-height: 1.3;
        }
        .service-icon-card p {
          font-size: 13px;
          color: #94a3b8;
          margin: 0;
          line-height: 1.4;
        }

        /* Core Values - Pure dark for contrast */
        .why-choose-gms {
          background: #06080c;
          border-top: 1px solid rgba(255,255,255,0.03);
          border-bottom: 1px solid rgba(255,255,255,0.03);
          padding: 60px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
        }
        .why-title-row {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          text-align: center;
        }
        .why-eyebrow {
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
        }
        .why-choose-gms h2 {
          font-size: 22px;
          font-weight: 950;
          letter-spacing: 1.5px;
          color: #fff;
          margin: 0;
        }
        .why-choose-gms h2 .text-orange {
          color: var(--primary);
        }
        .why-grid {
          max-width: 1200px;
          width: 100%;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 20px;
        }
        @media (max-width: 1024px) {
          .why-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        @media (max-width: 768px) {
          .why-grid {
            grid-template-columns: 1fr;
          }
        }
        .why-item {
          background: #11141a;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-top: 4px solid var(--primary);
          border-radius: var(--radius-lg);
          padding: 24px 20px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 16px;
          transition: all 0.3s ease;
        }
        .why-item:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 106, 26, 0.3);
          border-top-color: var(--primary);
          box-shadow: 0 12px 25px rgba(0, 0, 0, 0.4);
        }
        .why-icon {
          color: var(--primary);
          background: rgba(255, 106, 26, 0.1);
          padding: 10px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .why-desc {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .why-desc h4 {
          font-size: 14px;
          font-weight: 700;
          color: #fff;
          margin: 0;
        }
        .why-desc p {
          font-size: 13.5px;
          color: #94a3b8;
          margin: 0;
          line-height: 1.5;
        }

        /* Promotions - Dark background matching categories but different from black */
        .home-promotions {
          background: #131722;
          padding: 70px 24px;
          color: #ffffff;
        }
        .promotions-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 36px;
        }
        .promotions-header h2 {
          font-size: 24px;
          font-weight: 900;
          letter-spacing: 0.5px;
          position: relative;
          color: #ffffff;
        }
        .promotions-header h2::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 0;
          width: 40px;
          height: 3px;
          background: var(--primary);
        }
        .btn-view-all-promo {
          color: #94a3b8;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          transition: var(--transition);
        }
        .btn-view-all-promo:hover {
          color: var(--primary);
        }
        .promotions-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }
        @media (max-width: 1024px) {
          .promotions-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 576px) {
          .promotions-grid {
            grid-template-columns: 1fr;
          }
        }
        .promo-card {
          background: #1c2130;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .promo-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 106, 26, 0.4);
          box-shadow: 0 12px 25px rgba(0, 0, 0, 0.5);
        }
        .promo-image-wrapper {
          position: relative;
          height: 160px;
          overflow: hidden;
        }
        /* Different gradients for each promo card image */
        .promo-card:nth-child(1) .promo-image-wrapper::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255, 106, 26, 0.4) 0%, rgba(15, 23, 42, 0.75) 100%);
          z-index: 1;
        }
        .promo-card:nth-child(2) .promo-image-wrapper::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.4) 0%, rgba(15, 23, 42, 0.75) 100%);
          z-index: 1;
        }
        .promo-card:nth-child(3) .promo-image-wrapper::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.4) 0%, rgba(15, 23, 42, 0.75) 100%);
          z-index: 1;
        }
        .promo-card:nth-child(4) .promo-image-wrapper::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(20, 184, 166, 0.4) 0%, rgba(15, 23, 42, 0.75) 100%);
          z-index: 1;
        }
        .promo-image-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: all 0.5s ease;
        }
        .promo-card:hover .promo-image-wrapper img {
          transform: scale(1.08);
        }
        .discount-tag {
          position: absolute;
          top: 12px;
          right: 12px;
          background: linear-gradient(135deg, #ff4141 0%, #d31212 100%);
          color: #fff;
          font-size: 13px;
          font-weight: 800;
          padding: 5px 10px;
          border-radius: 30px;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.5);
          border: 2px solid #fff;
          z-index: 2;
          letter-spacing: 0.5px;
        }
        .promo-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .promo-body h3 {
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
          line-height: 1.3;
        }
        .promo-date {
          font-size: 12px;
          color: #94a3b8;
          margin: 0;
        }
        .btn-promo-details {
          background: transparent;
          color: var(--primary);
          border: 2px solid var(--primary);
          border-radius: var(--radius-md);
          padding: 8px 16px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          width: fit-content;
          font-family: inherit;
        }
        .btn-promo-details:hover {
          background: var(--primary);
          color: #fff;
          border-color: var(--primary);
          box-shadow: 0 4px 12px rgba(255, 106, 26, 0.3);
        }

        /* Slanted Stats Banner - Entirely orange matching GMS accent */
        .stats-banner-slant {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          padding: 30px 24px;
          position: relative;
          color: #fff;
        }
        .stats-banner-slant::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(255, 255, 255, 0.15) 0%, rgba(255,255,255,0) 100%);
          pointer-events: none;
        }
        .slant-container {
          max-width: 1200px;
          margin: 0 auto;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 30px;
        }
        .stats-grid-cols {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 30px;
          flex: 1;
        }
        @media (max-width: 992px) {
          .stats-grid-cols {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 576px) {
          .stats-grid-cols {
            grid-template-columns: 1fr;
          }
        }
        .stat-box {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .stat-icon-wrapper {
          width: 36px;
          height: 36px;
          background: rgba(255,255,255,0.18);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        .stat-info h3 {
          font-size: 24px;
          font-weight: 800;
          margin: 0;
          line-height: 1.1;
        }
        .stat-info p {
          font-size: 11px;
          color: rgba(255,255,255,0.8);
          margin: 0;
          font-weight: 500;
        }

        /* Consult Panel & CTA Override */
        .consult-wrapper {
          display: flex;
          align-items: center;
          gap: 16px;
          background: rgba(15, 23, 42, 0.3);
          border: 1px solid rgba(255,255,255,0.15);
          padding: 12px 24px;
          border-radius: 50px;
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        @media (max-width: 1200px) {
          .consult-wrapper {
            width: 100%;
            justify-content: center;
          }
        }
        @media (max-width: 576px) {
          .consult-wrapper {
            flex-direction: column;
            border-radius: var(--radius-lg);
            text-align: center;
            padding: 20px;
          }
        }
        .consult-avatar-container {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          overflow: hidden;
          border: 2px solid #fff;
          flex-shrink: 0;
        }
        .avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .consult-desc h4 {
          font-size: 13px;
          font-weight: 800;
          margin: 0;
          color: #fff;
        }
        .consult-desc p {
          font-size: 11px;
          color: rgba(255,255,255,0.9);
          margin: 0;
        }
        .stats-banner-slant .btn-call-now {
          background: transparent;
          color: #fff;
          border: 1.5px solid #fff;
          box-shadow: none;
          font-weight: 700;
          font-size: 12px;
          padding: 8px 20px;
          border-radius: 30px;
          display: inline-flex;
          align-items: center;
          transition: all 0.3s ease;
          white-space: nowrap;
          text-decoration: none;
        }
        .stats-banner-slant .btn-call-now:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }
        .btn-stats-booking {
          background: #ffffff;
          color: #ff5500;
          text-decoration: none;
          font-weight: 700;
          font-size: 12px;
          padding: 8px 20px;
          border-radius: 30px;
          display: inline-flex;
          align-items: center;
          transition: all 0.3s ease;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
          border: none;
          white-space: nowrap;
        }
        .btn-stats-booking:hover {
          background: rgba(255, 255, 255, 0.9);
          transform: translateY(-2px);
          box-shadow: 0 6px 15px rgba(0, 0, 0, 0.25);
        }

        /* Work Process Section */
        .home-work-process {
          background: #0f1115; /* match darker dark theme background in user screenshot */
          padding: 80px 24px;
          border-top: 1px solid rgba(255,255,255,0.03);
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }
        .process-section-header {
          text-align: center;
          margin-bottom: 50px;
        }
        .process-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 10px;
        }
        .process-section-title {
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin-bottom: 12px;
        }
        .process-section-title .text-orange {
          color: var(--primary);
        }
        .process-section-subtitle {
          font-size: 15px;
          color: #8c96a3;
          max-width: 700px;
          margin: 12px auto 0 auto;
          line-height: 1.5;
        }

        .process-timeline-wrapper {
          position: relative;
          width: 100%;
          max-width: 1100px;
          margin: 60px auto 20px auto;
          padding: 0;
        }
        .timeline-line {
          position: absolute;
          top: 36px; /* center of 72px circle */
          left: 9%;
          right: 9%;
          height: 2px;
          background: #1c2130;
          z-index: 1;
        }
        .timeline-line-active {
          position: absolute;
          top: 36px;
          left: 9%;
          width: 41%; /* spans from step 1 to step 3 */
          height: 2px;
          background: var(--primary);
          z-index: 2;
        }
        .timeline-steps {
          display: flex;
          justify-content: space-between;
          position: relative;
          z-index: 3;
        }
        .timeline-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 18%;
          text-align: center;
        }
        .step-circle {
          position: relative;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          font-weight: 800;
          color: #ffffff;
          margin-bottom: 20px;
          transition: all 0.3s ease;
          border: 4px solid #0f1115;
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.05);
        }

        /* Completed & Active Styles */
        .timeline-step.active .step-circle {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          box-shadow: 0 0 15px rgba(255, 85, 0, 0.4), 0 0 0 1px rgba(255, 85, 0, 0.2);
        }
        .timeline-step.disabled .step-circle {
          background: #2a3245; /* lighter slate blue */
          color: #94a3b8; /* readable slate gray */
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08);
          border-color: #0f1115;
        }

        /* Checkmark Badge for Completed Steps */
        .check-badge-icon {
          position: absolute;
          top: -2px;
          right: -2px;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #10b981; /* Emerald green */
          border: 2px solid #0f1115;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        }

        .step-title {
          font-size: 15px;
          font-weight: 700;
          margin: 0 0 8px 0;
          transition: color 0.3s ease;
        }
        .timeline-step.active .step-title {
          color: #ffffff;
        }
        .timeline-step.disabled .step-title {
          color: #cbd5e1; /* readable gray-silver */
        }

        .step-desc {
          font-size: 13px;
          line-height: 1.5;
          margin: 0;
          transition: color 0.3s ease;
        }
        .timeline-step.active .step-desc {
          color: #94a3b8;
        }
        .timeline-step.disabled .step-desc {
          color: #64748b; /* clearly visible slate gray */
        }

        /* Responsive timeline adjust */
        @media (max-width: 768px) {
          .timeline-line, .timeline-line-active {
            display: none;
          }
          .timeline-steps {
            flex-direction: column;
            gap: 30px;
            align-items: flex-start;
            padding-left: 20px;
          }
          .timeline-step {
            flex-direction: row;
            width: 100%;
            text-align: left;
            gap: 20px;
            align-items: flex-start;
          }
          .step-circle {
            margin-bottom: 0;
            flex-shrink: 0;
          }
          .step-desc {
            margin-top: 4px;
          }
        }

        /* Supported Brands Section */
        .home-supported-brands {
          background: #0f1115;
          padding: 70px 24px;
          border-top: 1px solid rgba(255,255,255,0.03);
        }
        .brands-section-header {
          text-align: center;
          margin-bottom: 45px;
        }
        .brands-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 8px;
        }
        .brands-section-title {
          font-size: 24px;
          font-weight: 900;
          letter-spacing: 0.5px;
          color: #ffffff;
          margin-bottom: 12px;
          position: relative;
          display: inline-block;
        }
        .brands-section-title::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 40px;
          height: 3px;
          background: var(--primary);
        }
        .brands-section-subtitle {
          font-size: 14px;
          color: #94a3b8;
          max-width: 600px;
          margin: 16px auto 0 auto;
          line-height: 1.6;
        }
        .home-brands-grid {
          display: grid;
          grid-template-columns: repeat(8, 1fr);
          gap: 15px;
        }
        @media (max-width: 1200px) {
          .home-brands-grid {
            grid-template-columns: repeat(4, 1fr);
          }
        }
        @media (max-width: 768px) {
          .home-brands-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        .home-brand-card {
          background: #1c2130;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          padding: 20px 10px;
          text-align: center;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .home-brand-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.4);
          border-color: rgba(255, 106, 26, 0.4);
        }
        .home-brand-logo-wrapper {
          width: 60px;
          height: 60px;
          background: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8px;
          overflow: hidden;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        }
        .home-brand-logo {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .home-brand-initial {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, var(--primary) 0%, #ff8c3a 100%);
          color: #fff;
          font-size: 20px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
        .home-brand-card h4 {
          font-size: 13px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }

        /* Testimonials Section */
        .home-testimonials {
          background: #06080c; /* match darker dark theme background in user screenshot */
          padding: 80px 24px;
          border-top: 1px solid rgba(255,255,255,0.03);
          border-bottom: 1px solid rgba(255,255,255,0.03);
        }
        .testimonials-section-header {
          text-align: center;
          margin-bottom: 30px;
        }
        .testimonials-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 10px;
        }
        .testimonials-section-title {
          font-size: 28px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin: 0 0 12px 0;
        }
        .testimonials-section-subtitle {
          font-size: 15px;
          color: #8c96a3;
          margin: 0;
        }
        
        /* Rating Summary Card */
        .rating-summary-card {
          max-width: 450px;
          margin: 0 auto 50px auto;
          background: #181d28;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-xl);
          padding: 20px 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .summary-rating-num {
          font-size: 54px;
          font-weight: 900;
          color: #ffffff;
          line-height: 1;
        }
        .summary-stars-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
          text-align: left;
        }
        .summary-stars-details .stars-row {
          color: #ff8c3a;
          font-size: 20px;
          letter-spacing: 2px;
        }
        .summary-counts {
          font-size: 13px;
          font-weight: 600;
          color: #cbd5e1;
        }
        .summary-sources {
          font-size: 11px;
          color: #64748b;
          letter-spacing: 0.5px;
        }
        
        /* Testimonials Grid */
        .testimonials-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          max-width: 1200px;
          margin: 0 auto;
        }
        @media (max-width: 992px) {
          .testimonials-grid {
            grid-template-columns: 1fr;
            max-width: 500px;
          }
        }
        .testimonial-card {
          background: #181d28;
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-lg);
          padding: 28px 24px;
          position: relative;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: left;
        }
        .testimonial-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 106, 26, 0.3);
          box-shadow: 0 12px 25px rgba(0, 0, 0, 0.4);
        }
        .quote-icon {
          position: absolute;
          top: 15px;
          right: 20px;
          font-size: 40px;
          font-family: Georgia, serif;
          color: rgba(255, 106, 26, 0.15);
          line-height: 1;
          pointer-events: none;
        }
        .testimonial-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .testimonial-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 800;
          color: #ffffff;
          flex-shrink: 0;
          box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        }
        .testimonial-user-info {
          display: flex;
          flex-direction: column;
          line-height: 1.3;
          text-align: left;
        }
        .testimonial-user-info h4 {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }
        .testimonial-user-info span {
          font-size: 12px;
          color: #8c96a3;
        }
        .testimonial-stars {
          color: #ff8c3a;
          font-size: 14px;
          letter-spacing: 1px;
          text-align: left;
        }
        .testimonial-text {
          font-size: 13.5px;
          color: #cbd5e1;
          line-height: 1.6;
          margin: 0;
          flex-grow: 1;
        }
        .testimonial-badge-wrapper {
          display: flex;
          margin-top: 4px;
        }
        .testimonial-badge {
          background: #ffffff;
          color: #11141a;
          font-size: 11px;
          font-weight: 700;
          padding: 6px 14px;
          border-radius: 20px;
          text-transform: capitalize;
        }

        /* Hero Slide Transitions */
        @keyframes fadeInSlide {
          from {
            opacity: 0;
            transform: translateY(15px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        /* Latest News Section Home Page */
        .home-latest-news {
          background: #131722;
          padding: 80px 24px;
          border-top: 1px solid rgba(255,255,255,0.03);
          color: #ffffff;
        }
        .news-section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 40px;
        }
        .news-eyebrow {
          display: block;
          color: var(--primary);
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 8px;
        }
        .news-section-title {
          font-size: 28px;
          font-weight: 900;
          letter-spacing: 0.5px;
          color: #ffffff;
          margin: 0;
        }
        .btn-view-all-news {
          color: #94a3b8;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          transition: all 0.2s;
        }
        .btn-view-all-news:hover {
          color: var(--primary);
        }
        .news-home-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 992px) {
          .news-home-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 640px) {
          .news-home-grid {
            grid-template-columns: 1fr;
          }
        }
        .news-home-card {
          background: #1c2130;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-lg);
          overflow: hidden;
          text-decoration: none;
          color: inherit;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
        }
        .news-home-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 106, 26, 0.3);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
        }
        .news-home-img-wrapper {
          position: relative;
          height: 180px;
          overflow: hidden;
          background: #0f1115;
        }
        .news-home-img-wrapper img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .news-home-card:hover .news-home-img-wrapper img {
          transform: scale(1.05);
        }
        .news-home-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #475569;
        }
        .news-home-cat-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(255, 106, 26, 0.9);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
          letter-spacing: 0.5px;
        }
        .news-home-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }
        .news-home-meta {
          font-size: 11.5px;
          color: #64748b;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
        }
        .news-home-meta span {
          display: flex;
          align-items: center;
        }
        .news-home-body h3 {
          font-size: 16px;
          font-weight: 800;
          color: #fff;
          margin: 0 0 10px 0;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          transition: color 0.2s;
        }
        .news-home-card:hover .news-home-body h3 {
          color: var(--primary);
        }
        .news-home-body p {
          font-size: 13px;
          color: #94a3b8;
          line-height: 1.5;
          margin: 0 0 16px 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .news-home-readmore {
          margin-top: auto;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--primary);
          display: flex;
          align-items: center;
          gap: 4px;
          transition: gap 0.2s;
        }
        .news-home-card:hover .news-home-readmore {
          gap: 7px;
        }

        .fade-in-slide {
          animation: fadeInSlide 0.7s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default Home;
