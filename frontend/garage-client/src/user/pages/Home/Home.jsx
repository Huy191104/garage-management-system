import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import repairServiceService from "../../../shared/services/repairServiceService";
import { useToast } from "../../../shared/components/common/Toast";

function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  // State
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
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

  const displayServices = services.length > 0 ? services : fallbackServices;

  // Load services for booking dropdown
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await repairServiceService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } }));
        setServices(res.data?.data || []);
      } catch (err) {
        console.error("Lỗi khi tải dịch vụ:", err);
      } finally {
        setLoadingServices(false);
      }
    };
    fetchServices();
  }, []);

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

  const handleQuickBookSubmit = (e) => {
    e.preventDefault();
    if (!form.serviceId || !form.date || !form.time) {
      showToast("Lưu ý", "Vui lòng chọn đầy đủ thông tin đặt lịch hẹn.", "warning");
      return;
    }
    // Redirect to booking page with state
    navigate(`/booking?serviceId=${form.serviceId}&date=${form.date}&time=${form.time}`);
  };

  // Helper to find service ID by name patterns (for service card quick booking)
  const handleServiceCardClick = (serviceKeyword) => {
    const matched = services.find(s => 
      s.serviceName?.toLowerCase().includes(serviceKeyword.toLowerCase())
    );
    if (matched) {
      navigate(`/booking?serviceId=${matched.id}`);
    } else {
      navigate("/booking");
    }
  };

  return (
    <div className="home-portal-page">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-grid-container">
          
          {/* Left Hero Content */}
          <div className="hero-left-content">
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
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div className="bullet-text">
                  <strong>Bảo hành uy tín</strong>
                  <span>Cam kết chất lượng</span>
                </div>
              </div>

              <div className="bullet-item">
                <span className="bullet-icon-wrapper">
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <div className="bullet-text">
                  <strong>Đặt lịch nhanh chóng</strong>
                  <span>Tiết kiệm thời gian</span>
                </div>
              </div>

              <div className="bullet-item">
                <span className="bullet-icon-wrapper">
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none">
                    <polyline points="20 6 9 17 4 12" />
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
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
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
          <div className="hero-center-car">
            <img src="/yellow_sports_car.png" alt="Yellow Sports Car" className="car-image" />
            <div className="carousel-indicator-dots">
              <span className="dot active"></span>
              <span className="dot"></span>
              <span className="dot"></span>
              <span className="dot"></span>
            </div>
          </div>

          {/* Right Glassmorphic Form */}
          <div className="hero-right-form">
            <form onSubmit={handleQuickBookSubmit} className="glass-booking-card">
              <div className="card-header">
                <div className="calendar-icon-container">
                  <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </div>
                <h3>ĐẶT LỊCH HẸN</h3>
              </div>

              <div className="glass-fields-wrapper">
                <div className="glass-field">
                  <label>Chọn dịch vụ</label>
                  <select name="serviceId" value={form.serviceId} onChange={handleInputChange} required>
                    <option value="">-- Chọn dịch vụ --</option>
                    {loadingServices ? (
                      <option disabled>Đang tải dịch vụ...</option>
                    ) : (
                      displayServices.map(s => (
                        <option key={s.id} value={s.id}>{s.serviceName}</option>
                      ))
                    )}
                  </select>
                </div>

                <div className="glass-field">
                  <label>Chọn ngày</label>
                  <input type="date" name="date" value={form.date} onChange={handleInputChange} min={new Date().toISOString().split("T")[0]} required />
                </div>

                <div className="glass-field">
                  <label>Chọn giờ</label>
                  <select name="time" value={form.time} onChange={handleInputChange} required>
                    <option value="">-- Chọn giờ --</option>
                    <option value="08:00">08:00 AM</option>
                    <option value="09:00">09:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="13:30">13:30 PM</option>
                    <option value="14:30">14:30 PM</option>
                    <option value="15:30">15:30 PM</option>
                    <option value="16:30">16:30 PM</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-glass-submit">
                Đặt lịch ngay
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
          <div className="services-grid-layout">
            
            {/* Service 1 */}
            <div className="service-icon-card" onClick={() => handleServiceCardClick("bảo dưỡng")}>
              <div className="service-card-icon-wrapper wrench-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              </div>
              <h4>Bảo dưỡng định kỳ</h4>
              <p>Kiểm tra tổng quát, bảo dưỡng theo tiêu chuẩn</p>
            </div>

            {/* Service 2 */}
            <div className="service-icon-card" onClick={() => handleServiceCardClick("sửa chữa")}>
              <div className="service-card-icon-wrapper engine-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <path d="M9 9h6v6H9z" />
                  <line x1="9" y1="1" x2="9" y2="3" />
                  <line x1="15" y1="1" x2="15" y2="3" />
                </svg>
              </div>
              <h4>Sửa chữa động cơ</h4>
              <p>Chẩn đoán, sửa chữa động cơ chuyên sâu</p>
            </div>

            {/* Service 3 */}
            <div className="service-icon-card" onClick={() => handleServiceCardClick("lốp")}>
              <div className="service-card-icon-wrapper tire-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="6" />
                  <line x1="12" y1="2" x2="12" y2="6" />
                  <line x1="12" y1="18" x2="12" y2="22" />
                  <line x1="2" y1="12" x2="6" y2="12" />
                  <line x1="18" y1="12" x2="22" y2="12" />
                </svg>
              </div>
              <h4>Lốp xe</h4>
              <p>Cân bằng, đảo lốp, thay lốp chính hãng</p>
            </div>

            {/* Service 4 */}
            <div className="service-icon-card" onClick={() => handleServiceCardClick("dầu")}>
              <div className="service-card-icon-wrapper oil-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <h4>Thay dầu nhớt</h4>
              <p>Thay dầu, lọc nhớt chính hãng</p>
            </div>

            {/* Service 5 */}
            <div className="service-icon-card" onClick={() => handleServiceCardClick("phanh")}>
              <div className="service-card-icon-wrapper brake-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v12M6 12h12" />
                </svg>
              </div>
              <h4>Hệ thống phanh</h4>
              <p>Kiểm tra, bảo dưỡng phanh an toàn</p>
            </div>

            {/* Service 6 */}
            <div className="service-icon-card" onClick={() => handleServiceCardClick("điều hòa")}>
              <div className="service-card-icon-wrapper ac-icon">
                <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none">
                  <path d="M9.59 4.59A2 2 0 1 1 11 8H2m12.41 11.41A2 2 0 1 1 13 16h9" />
                  <path d="M8 12h8" />
                </svg>
              </div>
              <h4>Điều hòa</h4>
              <p>Vệ sinh, nạp gas điều hòa</p>
            </div>

            {/* Service 7 */}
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

          </div>
        </div>
      </section>

      {/* Core Values Section */}
      <section className="why-choose-gms">
        <div className="why-title-row">
          <div className="lightning-icon">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
          </div>
          <h2>VÌ SAO CHỌN GMS?</h2>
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
            {/* Promo 1 */}
            <div className="promo-card">
              <div className="promo-image-wrapper">
                <img src="https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=400&auto=format&fit=crop" alt="Thay dầu nhớt" />
                <span className="discount-tag">-20%</span>
              </div>
              <div className="promo-body">
                <h3>Giảm 20% thay dầu nhớt</h3>
                <p className="promo-date">Áp dụng đến 30/06/2026</p>
                <button onClick={() => handleServiceCardClick("dầu")} className="btn-promo-details">
                  Xem chi tiết
                </button>
              </div>
            </div>

            {/* Promo 2 */}
            <div className="promo-card">
              <div className="promo-image-wrapper">
                <img src="https://images.unsplash.com/photo-1554223140-896e43e59c6e?q=80&w=400&auto=format&fit=crop" alt="Hệ thống phanh" />
                <span className="discount-tag">-15%</span>
              </div>
              <div className="promo-body">
                <h3>Giảm 15% hệ thống phanh</h3>
                <p className="promo-date">Áp dụng đến 30/06/2026</p>
                <button onClick={() => handleServiceCardClick("phanh")} className="btn-promo-details">
                  Xem chi tiết
                </button>
              </div>
            </div>

            {/* Promo 3 */}
            <div className="promo-card">
              <div className="promo-image-wrapper">
                <img src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=400&auto=format&fit=crop" alt="Ắc quy" />
                <span className="discount-tag">-10%</span>
              </div>
              <div className="promo-body">
                <h3>Giảm 10% ắc quy</h3>
                <p className="promo-date">Áp dụng đến 30/06/2026</p>
                <button onClick={() => handleServiceCardClick("ắc quy")} className="btn-promo-details">
                  Xem chi tiết
                </button>
              </div>
            </div>

            {/* Promo 4 */}
            <div className="promo-card">
              <div className="promo-image-wrapper">
                <img src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?q=80&w=400&auto=format&fit=crop" alt="Rửa xe" />
                <span className="discount-tag">-20%</span>
              </div>
              <div className="promo-body">
                <h3>Giảm 20% rửa xe</h3>
                <p className="promo-date">Áp dụng đến 30/06/2026</p>
                <button onClick={() => navigate("/services")} className="btn-promo-details">
                  Xem chi tiết
                </button>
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
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/>
                  <line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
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
            <a href="tel:19001234" className="btn-call-now">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style={{ marginRight: "6px" }}>
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Liên hệ ngay
            </a>
          </div>

        </div>
      </section>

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
          grid-template-columns: 1.1fr 1fr 0.9fr;
          gap: 30px;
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
        }
        .car-image {
          width: 120%;
          max-width: 500px;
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

        /* Glassmorphic Form */
        .hero-right-form {
          display: flex;
          justify-content: flex-end;
        }
        .glass-booking-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-xl);
          padding: 24px;
          width: 100%;
          max-width: 340px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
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

        /* Service category cards */
        .home-services-categories {
          background: #fff;
          padding: 60px 24px;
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
        .service-icon-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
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
          box-shadow: 0 10px 20px rgba(15, 23, 42, 0.08);
          border-color: rgba(255, 106, 26, 0.3);
          background: #fff;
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
        /* Specific icon colors */
        .wrench-icon { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
        .engine-icon { background: rgba(16, 185, 129, 0.1); color: #10b981; }
        .tire-icon { background: rgba(139, 92, 246, 0.1); color: #8b5cf6; }
        .oil-icon { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
        .brake-icon { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
        .ac-icon { background: rgba(6, 182, 212, 0.1); color: #06b6d4; }
        .other-icon { background: rgba(100, 116, 139, 0.1); color: #64748b; }

        .service-icon-card:hover .service-card-icon-wrapper {
          transform: scale(1.1);
        }
        .service-icon-card h4 {
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
          line-height: 1.3;
        }
        .service-icon-card p {
          font-size: 11px;
          color: #64748b;
          margin: 0;
          line-height: 1.4;
        }

        /* Core Values */
        .why-choose-gms {
          background: #090a0d;
          border-top: 1px solid rgba(255,255,255,0.05);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 30px;
        }
        .why-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .lightning-icon {
          color: var(--primary);
          animation: flicker 3s infinite;
        }
        @keyframes flicker {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        .why-choose-gms h2 {
          font-size: 20px;
          font-weight: 950;
          letter-spacing: 1.5px;
          color: #fff;
          margin: 0;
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
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 12px;
        }
        .why-icon {
          color: var(--primary);
          flex-shrink: 0;
          margin-top: 2px;
        }
        .why-desc {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .why-desc h4 {
          font-size: 13px;
          font-weight: 700;
          color: #fff;
          margin: 0;
        }
        .why-desc p {
          font-size: 11px;
          color: #64748b;
          margin: 0;
          line-height: 1.4;
        }

        /* Promotions */
        .home-promotions {
          background: #0f1115;
          padding: 70px 24px;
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
          color: #b3bac5;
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
          background: #15181f;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: all 0.3s ease;
        }
        .promo-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 106, 26, 0.25);
          box-shadow: 0 10px 25px rgba(0,0,0,0.3);
        }
        .promo-image-wrapper {
          position: relative;
          height: 160px;
          overflow: hidden;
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
          background: #ef4444;
          color: #fff;
          font-size: 12px;
          font-weight: 800;
          padding: 4px 8px;
          border-radius: var(--radius-xs);
          box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
        }
        .promo-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .promo-body h3 {
          font-size: 15px;
          font-weight: 700;
          color: #fff;
          margin: 0;
          line-height: 1.3;
        }
        .promo-date {
          font-size: 11px;
          color: #64748b;
          margin: 0;
        }
        .btn-promo-details {
          background: #242933;
          color: #fff;
          border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: var(--radius-md);
          padding: 8px 16px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          width: fit-content;
          font-family: inherit;
        }
        .btn-promo-details:hover {
          background: var(--primary);
          border-color: var(--primary);
          box-shadow: 0 4px 10px rgba(255, 106, 26, 0.3);
        }

        /* Slanted Stats Banner */
        .stats-banner-slant {
          background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
          padding: 30px 24px;
          position: relative;
          color: #fff;
        }
        .stats-banner-slant::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(255, 106, 26, 0.15) 0%, rgba(255,255,255,0) 100%);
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
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          flex-shrink: 0;
        }
        .stat-info h3 {
          font-size: 24px;
          font-weight: 800;
          margin: 0;
          line-height: 1.1;
        }
        .stat-info p {
          font-size: 11px;
          color: rgba(255,255,255,0.7);
          margin: 0;
          font-weight: 500;
        }

        /* Consult Panel */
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
          border: 2px solid var(--primary);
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
          color: rgba(255,255,255,0.8);
          margin: 0;
        }
        .btn-call-now {
          background: var(--primary);
          color: #fff;
          text-decoration: none;
          font-weight: 700;
          font-size: 12px;
          padding: 8px 20px;
          border-radius: 30px;
          display: inline-flex;
          align-items: center;
          transition: all 0.3s ease;
          box-shadow: 0 4px 10px rgba(255, 106, 26, 0.3);
          border: none;
          white-space: nowrap;
        }
        .btn-call-now:hover {
          background: var(--primary-hover);
          transform: translateY(-2px);
          box-shadow: 0 6px 15px rgba(255, 106, 26, 0.4);
        }
      `}</style>
    </div>
  );
}

export default Home;
