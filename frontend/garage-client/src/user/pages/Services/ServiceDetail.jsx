import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import repairServiceService from "../../../shared/services/repairServiceService";

function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchService = async () => {
      setLoading(true);
      try {
        const res = await repairServiceService.getById(id);
        if (res.data?.data) {
          setService(res.data.data);
        } else {
          setError("Không tìm thấy thông tin dịch vụ.");
        }
      } catch (err) {
        console.error("Lỗi khi tải chi tiết dịch vụ:", err);
        setError("Không thể tải thông tin chi tiết dịch vụ. Vui lòng thử lại sau.");
      } finally {
        setLoading(false);
      }
    };
    fetchService();
  }, [id]);

  const getServiceIcon = (name) => {
    const serviceNameLower = name?.toLowerCase() || "";
    if (serviceNameLower.includes("bảo dưỡng")) {
      return (
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    }
    if (serviceNameLower.includes("sửa chữa") || serviceNameLower.includes("động cơ") || serviceNameLower.includes("hộp số")) {
      return (
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <path d="M9 9h6v6H9z" />
          <line x1="9" y1="1" x2="9" y2="3" />
          <line x1="15" y1="1" x2="15" y2="3" />
        </svg>
      );
    }
    if (serviceNameLower.includes("lốp") || serviceNameLower.includes("mâm") || serviceNameLower.includes("vỏ") || serviceNameLower.includes("bánh")) {
      return (
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="2" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="22" y2="12" />
        </svg>
      );
    }
    if (serviceNameLower.includes("dầu") || serviceNameLower.includes("nhớt") || serviceNameLower.includes("lọc")) {
      return (
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    }
    if (serviceNameLower.includes("phanh") || serviceNameLower.includes("thắng")) {
      return (
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v12M6 12h12" />
        </svg>
      );
    }
    if (serviceNameLower.includes("điều hòa") || serviceNameLower.includes("lạnh") || serviceNameLower.includes("máy lạnh") || serviceNameLower.includes("ac")) {
      return (
        <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
          <path d="M9.59 4.59A2 2 0 1 1 11 8H2m12.41 11.41A2 2 0 1 1 13 16h9" />
          <path d="M8 12h8" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="2" fill="none">
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </svg>
    );
  };

  return (
    <div className="service-detail-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <span className="page-eyebrow" style={{ display: "block", color: "var(--primary)", fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "12px" }}>CHI TIẾT DỊCH VỤ</span>
          <h1>{service ? service.serviceName : "Chi Tiết Dịch Vụ"}</h1>
          <p>Tìm hiểu thêm thông tin về dịch vụ chăm sóc ô tô chất lượng cao của chúng tôi</p>
        </div>
      </div>

      <div className="portal-container">
        <div className="back-link-wrapper">
          <Link to="/home" className="back-link">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Quay lại trang chủ
          </Link>
          <span className="separator">|</span>
          <Link to="/services" className="back-link">
            Tất cả dịch vụ
          </Link>
        </div>

        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải thông tin dịch vụ...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <h3>Đã xảy ra lỗi</h3>
            <p>{error}</p>
            <Link to="/services" className="btn-error-back">Quay lại danh mục</Link>
          </div>
        ) : service ? (
          <div className="detail-card-layout">
            <div className="detail-card-main">
              <div className="detail-card-header">
                <div className="detail-icon-wrapper">
                  {getServiceIcon(service.serviceName)}
                </div>
                <div className="detail-title-block">
                  <span className="category-tag">{service.categoryName || "Dịch vụ"}</span>
                  <h2>{service.serviceName}</h2>
                </div>
              </div>

              <div className="detail-card-body">
                <h3>Mô Tả Dịch Vụ</h3>
                <p className="description-text">
                  {service.description || "Chưa có mô tả chi tiết cho dịch vụ này. Chúng tôi luôn cam kết cung cấp dịch vụ tốt nhất và quy trình chăm sóc xe đạt tiêu chuẩn kỹ thuật cao nhất."}
                </p>

                <div className="why-choose-this-service">
                  <h4>Cam kết chất lượng GMS:</h4>
                  <ul>
                    <li>
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" style={{ marginRight: "4px" }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Kỹ thuật viên tay nghề cao thực hiện trực tiếp.
                    </li>
                    <li>
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" style={{ marginRight: "4px" }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Thiết bị chẩn đoán và phụ tùng chính hãng 100%.
                    </li>
                    <li>
                      <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="3" fill="none" style={{ marginRight: "4px" }}>
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Báo giá minh bạch trước khi làm, không chi phí ẩn.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="detail-card-sidebar">
              <div className="pricing-box">
                <span className="pricing-label">Đơn giá tham khảo</span>
                <h2 className="pricing-value">{Number(service.price || 0).toLocaleString("vi-VN")}đ</h2>
                <p className="pricing-note">* Giá có thể thay đổi tùy thuộc vào dòng xe và loại phụ tùng thay thế thực tế.</p>

                <Link to={`/booking?serviceId=${service.id}`} className="btn-book-now-large">
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ marginRight: "8px" }}>
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  Đặt lịch hẹn ngay
                </Link>
              </div>

              <div className="support-box">
                <h4>Cần tư vấn thêm?</h4>
                <p>Gọi ngay Hotline của GMS để gặp kỹ thuật viên tư vấn trực tiếp về tình trạng xe.</p>
                <a href="tel:19001234" className="hotline-btn">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style={{ marginRight: "8px" }}>
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  1900 1234
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <style>{`
        .service-detail-portal-page {
          background: #0b0d10; /* Dark background matching homepage */
          padding-bottom: 80px;
          min-height: 600px;
          font-family: 'Inter', sans-serif;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #10141e 0%, #07090e 100%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding: 60px 24px;
          text-align: center;
          color: #fff;
          position: relative;
        }
        .page-header-banner::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 80px;
          height: 2px;
          background: var(--primary);
        }
        .banner-content {
          max-width: 800px;
          margin: 0 auto;
        }
        .banner-content h1 {
          font-size: 32px;
          font-weight: 900;
          letter-spacing: -0.5px;
          color: #ffffff;
          margin: 0 0 12px 0;
        }
        .banner-content p {
          color: #8c96a3;
          font-size: 15px;
          margin: 0;
        }
        .portal-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 30px 24px 0 24px;
        }
        .back-link-wrapper {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 30px;
        }
        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #94a3b8;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .back-link svg {
          transition: transform 0.2s ease;
        }
        .back-link:hover {
          color: var(--primary);
        }
        .back-link:hover svg {
          transform: translateX(-3px);
        }
        .separator {
          color: rgba(255, 255, 255, 0.15);
        }
        
        .detail-card-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 30px;
          align-items: start;
        }
        @media (min-width: 992px) {
          .detail-card-layout {
            grid-template-columns: 2fr 1fr;
          }
        }
        
        .detail-card-main {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 40px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .detail-card-header {
          display: flex;
          align-items: flex-start;
          gap: 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 24px;
          margin-bottom: 24px;
        }
        .detail-icon-wrapper {
          width: 80px;
          height: 80px;
          background: rgba(255, 106, 26, 0.1);
          border: 1px solid rgba(255, 106, 26, 0.2);
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          flex-shrink: 0;
          box-shadow: 0 4px 10px rgba(255, 106, 26, 0.1);
        }
        .detail-title-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .category-tag {
          align-self: flex-start;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #ff8c3a;
          background: rgba(255, 106, 26, 0.12);
          padding: 4px 10px;
          border-radius: var(--radius-sm);
        }
        .detail-title-block h2 {
          font-size: 26px;
          font-weight: 800;
          color: #ffffff;
          margin: 0;
          line-height: 1.2;
        }
        
        .detail-card-body h3 {
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 14px;
        }
        .description-text {
          font-size: 15px;
          line-height: 1.7;
          color: #94a3b8;
          margin-bottom: 30px;
          white-space: pre-line;
        }
        
        .why-choose-this-service {
          background: rgba(255, 255, 255, 0.02);
          border-left: 4px solid var(--primary);
          border-radius: 0 var(--radius-md) var(--radius-md) 0;
          padding: 20px 24px;
        }
        .why-choose-this-service h4 {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 12px;
        }
        .why-choose-this-service ul {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .why-choose-this-service li {
          font-size: 14px;
          color: #94a3b8;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .why-choose-this-service li svg {
          color: var(--success);
          flex-shrink: 0;
        }
 
        .detail-card-sidebar {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        
        .pricing-box {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 30px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          text-align: center;
        }
        .pricing-label {
          font-size: 12px;
          color: #64748b;
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.5px;
        }
        .pricing-value {
          font-size: 32px;
          font-weight: 800;
          color: #ffffff;
          margin: 10px 0 14px 0;
        }
        .pricing-note {
          font-size: 12px;
          color: #64748b;
          line-height: 1.5;
          margin-bottom: 24px;
        }
        
        .btn-book-now-large {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          padding: 14px 24px;
          border-radius: var(--radius-lg);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-book-now-large:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(255, 85, 0, 0.35);
        }
        
        .support-box {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 24px;
          color: #fff;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .support-box h4 {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 8px;
          color: #fff;
        }
        .support-box p {
          font-size: 13.5px;
          color: #94a3b8;
          line-height: 1.6;
          margin-bottom: 16px;
        }
        .hotline-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: rgba(255, 255, 255, 0.04);
          color: #fff;
          font-weight: 700;
          padding: 10px 16px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
        }
        .hotline-btn:hover {
          background: var(--primary);
          border-color: var(--primary);
        }
        
        .loader-container, .error-container {
          text-align: center;
          padding: 80px 24px;
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        .loader-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.08);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        .error-container svg {
          color: var(--danger);
          margin-bottom: 16px;
        }
        .error-container h3 {
          font-size: 20px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 8px;
        }
        .error-container p {
          color: #8c96a3;
          font-size: 14px;
          margin-bottom: 24px;
        }
        .btn-error-back {
          display: inline-block;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          padding: 10px 20px;
          border-radius: var(--radius-md);
          text-decoration: none;
          font-weight: 700;
          font-size: 14px;
          transition: all 0.2s ease;
        }
        .btn-error-back:hover {
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.3);
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default ServiceDetail;
