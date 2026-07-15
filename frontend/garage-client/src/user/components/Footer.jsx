import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import serviceCategoryService from "../../shared/services/serviceCategoryService";

function Footer() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await serviceCategoryService.getAll().catch(() => ({ data: { data: [] } }));
        setCategories(res.data?.data || []);
      } catch (err) {
        console.error("Lỗi khi tải danh mục ở footer:", err);
      }
    };
    fetchCategories();
  }, []);

  const fallbackCategories = [
    { id: "1", name: "Bảo dưỡng định kỳ" },
    { id: "2", name: "Sửa chữa động cơ" },
    { id: "3", name: "Lốp xe" },
    { id: "4", name: "Thay dầu nhớt" },
    { id: "5", name: "Hệ thống phanh" }
  ];

  const displayCategories = categories.length > 0 ? categories.slice(0, 5) : fallbackCategories;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="user-footer">
      <div className="footer-container">
        {/* Top 5 columns section */}
        <div className="footer-sections">
          {/* Col 1: Brand */}
          <div className="footer-col brand-col">
            <div className="footer-logo">
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="3" fill="#ff6a1a" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              <span className="logo-text">GMS</span>
            </div>
            <p className="footer-desc">
              GMS - Garage uy tín, dịch vụ chuyên nghiệp. Chăm sóc xe của bạn như chính chiếc xe của chúng tôi. An tâm trên mọi hành trình.
            </p>
            <div className="social-links">
              <a href="#" className="social-icon" aria-label="Facebook">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                  <path d="M18.77 7.46H14.5v-1.9c0-.9.6-1.1 1-1.1h3V.5h-4.33C10.24.5 9.5 3.44 9.5 5.32v2.14H6V11.2h3.5v9.3h4.5v-9.3h3.85l.42-3.74z"/>
                </svg>
              </a>
              <a href="#" className="social-icon" aria-label="Youtube">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                  <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.519 0-9.388.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.869.508 9.388.508 9.388.508s7.519 0 9.388-.508a3.002 3.002 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
              <a href="#" className="social-icon" aria-label="Instagram">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
                </svg>
              </a>
              <a href="#" className="social-icon" aria-label="Tiktok">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
                  <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.02 1.63 4.15 1.12 1.25 2.68 2.05 4.34 2.27v3.66c-1.84-.04-3.61-.71-5-1.92-.06 2.52-.02 5.05-.04 7.57-.1 1.62-.64 3.22-1.63 4.5-1.51 1.95-3.92 3.12-6.39 3.19-2.73.1-5.46-1.12-7-3.32-1.62-2.31-1.92-5.4-1.07-8.01C2.33 8.78 5.17 6.64 8.27 6.67c.01 1.28-.02 2.56-.01 3.84-1.28-.1-2.58.42-3.29 1.48-.77 1.13-.74 2.68.04 3.75.82 1.13 2.3 1.61 3.63 1.26 1.34-.36 2.36-1.59 2.45-2.98.05-4.73.02-9.47.04-14.2.46-.38.9-.78 1.39-1.15.01-.24.01-.48.01-.72z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="footer-col links-col">
            <h4>LIÊN KẾT NHANH</h4>
            <ul>
              <li><Link to="/home">Trang chủ</Link></li>
              <li><Link to="/services">Dịch vụ</Link></li>
              <li><Link to="/booking">Đặt lịch</Link></li>
              <li><Link to="/supported-brands">Hãng xe</Link></li>
              <li><a href="#promotions">Khuyến mãi</a></li>
              <li><Link to="/news">Tin tức</Link></li>
            </ul>
          </div>

          {/* Col 3: Services */}
          <div className="footer-col links-col">
            <h4>DỊCH VỤ</h4>
            <ul>
              {displayCategories.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/services?category=${encodeURIComponent(cat.name)}`}>
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li><Link to="/services">Xem thêm...</Link></li>
            </ul>
          </div>

          {/* Col 4: Support */}
          <div className="footer-col links-col">
            <h4>HỖ TRỢ</h4>
            <ul>
              <li><Link to="/support?tab=faq">Câu hỏi thường gặp</Link></li>
              <li><Link to="/support?tab=warranty">Chính sách bảo hành</Link></li>
              <li><Link to="/support?tab=terms">Quy định sử dụng</Link></li>
              <li><Link to="/support?tab=booking-guide">Hướng dẫn đặt lịch</Link></li>
              <li><Link to="/contact">Liên hệ hỗ trợ</Link></li>
            </ul>
          </div>

          {/* Col 5: Contact & Subscription */}
          <div className="footer-col contact-col">
            <h4>LIÊN HỆ</h4>
            <div className="contact-details">
              <p>
                <svg className="contact-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                123 Đường ABC, Quận 1, TP. Hồ Chí Minh
              </p>
              <p>
                <svg className="contact-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                1900 1234
              </p>
              <p>
                <svg className="contact-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                support@gms.com
              </p>
              <p>
                <svg className="contact-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                www.gms.com
              </p>
            </div>

            {/* Newsletter Subscription */}
            <div className="newsletter-box">
              <h5>ĐĂNG KÝ NHẬN TIN</h5>
              <p className="newsletter-subtitle">Nhận thông tin khuyến mãi và ưu đãi mới nhất từ GMS</p>
              <form onSubmit={(e) => e.preventDefault()} className="subscribe-form">
                <input type="email" placeholder="Nhập email của bạn" required />
                <button type="submit" aria-label="Subscribe">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="5" y1="12" x2="19" y2="12"/>
                    <polyline points="12 5 19 12 12 19"/>
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom bar & Scroll to top */}
        <div className="footer-bottom">
          <p className="copyright-text">
            &copy; {new Date().getFullYear()} Garage Management System. All rights reserved.
          </p>
          <button className="btn-scroll-top" onClick={scrollToTop} aria-label="Back to top">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="18 15 12 9 6 15"/>
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        .user-footer {
          background: #080a0c;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding: 70px 0 24px 0;
          color: #8c96a3;
          font-family: 'Inter', sans-serif;
          font-size: 14px;
          position: relative;
        }
        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }
        .footer-sections {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr 2fr;
          gap: 30px;
          margin-bottom: 50px;
        }
        @media (max-width: 992px) {
          .footer-sections {
            grid-template-columns: repeat(2, 1fr);
            gap: 40px;
          }
          .brand-col, .contact-col {
            grid-column: span 2;
          }
        }
        @media (max-width: 576px) {
          .footer-sections {
            grid-template-columns: 1fr;
          }
          .brand-col, .contact-col {
            grid-column: span 1;
          }
        }
        .footer-col h4 {
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          margin-bottom: 24px;
          letter-spacing: 0.5px;
          padding-bottom: 8px;
          border-bottom: 2px solid var(--primary);
          display: inline-block;
        }
        .brand-col {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #fff;
          font-size: 24px;
          font-weight: 900;
        }
        .footer-logo svg {
          color: var(--primary);
        }
        .footer-desc {
          line-height: 1.6;
          color: #8c96a3;
        }
        .social-links {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }
        .social-icon {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: transparent;
          color: #8c96a3;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
          text-decoration: none;
        }
        .social-icon:hover {
          background: var(--primary);
          color: #fff;
          border-color: var(--primary);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 106, 26, 0.35);
        }
        .links-col ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .links-col ul li a {
          color: #8c96a3;
          text-decoration: none;
          transition: var(--transition);
          display: inline-block;
        }
        .links-col ul li a:hover {
          color: #fff;
          transform: translateX(4px);
        }
        .contact-col {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .contact-details {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .contact-details p {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          line-height: 1.4;
        }
        .contact-icon {
          color: var(--primary);
          margin-top: 2px;
          flex-shrink: 0;
        }
        .newsletter-box {
          background: rgba(255, 255, 255, 0.05);
          border: 1.5px solid rgba(255, 106, 26, 0.35);
          border-radius: var(--radius-lg);
          padding: 20px;
          margin-top: 15px;
          box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.2);
        }
        .newsletter-box h5 {
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 8px;
          letter-spacing: 0.5px;
        }
        .newsletter-subtitle {
          font-size: 11px;
          color: #8c96a3;
          margin-bottom: 12px;
          line-height: 1.4;
        }
        .subscribe-form {
          display: flex;
          border-radius: var(--radius-md);
          overflow: hidden;
          background: #0f1115;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .subscribe-form input {
          flex: 1;
          background: transparent;
          border: none;
          padding: 8px 12px;
          color: #fff;
          font-size: 13px;
          outline: none;
        }
        .subscribe-form button {
          background: var(--primary);
          color: #fff;
          border: none;
          width: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
        }
        .subscribe-form button:hover {
          background: var(--primary-hover);
        }
        .footer-bottom {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .copyright-text {
          font-size: 12px;
          color: #64748b;
        }
        .btn-scroll-top {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .btn-scroll-top:hover {
          background: var(--primary);
          border-color: var(--primary);
          transform: translateY(-3px);
          box-shadow: 0 4px 15px rgba(255, 106, 26, 0.4);
        }
      `}</style>
    </footer>
  );
}

export default Footer;
