import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";

function SupportedBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBrands = async () => {
      setLoading(true);
      try {
        const res = await vehicleBrandService.getAll();
        setBrands(res.data?.data || []);
      } catch (err) {
        console.error("Lỗi khi tải danh sách hãng xe:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBrands();
  }, []);

  return (
    <div className="supported-brands-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <span className="page-eyebrow" style={{ display: "block", color: "var(--primary)", fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "12px" }}>THƯƠNG HIỆU HỖ TRỢ</span>
          <h1>Các Dòng Xe Nhận Sửa Chữa</h1>
          <p>GMS tự hào hỗ trợ bảo dưỡng, sửa chữa chuyên nghiệp cho hầu hết các thương hiệu ô tô thông dụng và cao cấp hiện nay</p>
        </div>
      </div>

      <div className="portal-container">
        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải danh sách thương hiệu...</p>
          </div>
        ) : brands.length === 0 ? (
          <div className="empty-results">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <h3>Chưa cập nhật danh sách hãng xe</h3>
            <p>Vui lòng quay lại sau.</p>
          </div>
        ) : (
          <div className="brands-grid-container">
            {brands.map((brand) => (
              <div key={brand.id} className="brand-card">
                <div className="brand-logo-wrapper">
                  {brand.imageUrl ? (
                    <img src={brand.imageUrl} alt={brand.name} className="brand-logo-image" />
                  ) : (
                    <div className="brand-initial-avatar">
                      {(brand.name || "?").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <h3 className="brand-title">{brand.name}</h3>
                <p className="brand-desc">
                  {brand.description || `Dịch vụ bảo dưỡng và sửa chữa tiêu chuẩn cao dành riêng cho dòng xe ${brand.name}.`}
                </p>
                <div className="brand-card-footer">
                  <Link to={`/booking?brandId=${brand.id}`} className="btn-brand-book">
                    Đặt lịch sửa xe này
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .supported-brands-portal-page {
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
          padding: 50px 24px 0 24px;
        }
        
        .brands-grid-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 30px;
        }
        
        .brand-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: var(--radius-xl);
          padding: 35px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .brand-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 106, 26, 0.25);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5), 0 0 15px rgba(255, 85, 0, 0.1);
        }
        
        .brand-logo-wrapper {
          width: 90px;
          height: 90px;
          background: #fff;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
          overflow: hidden;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
          padding: 6px;
        }
        .brand-logo-image {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        
        .brand-initial-avatar {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          font-size: 32px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }
        
        .brand-title {
          font-size: 20px;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 10px 0;
        }
        .brand-desc {
          font-size: 13.5px;
          color: #94a3b8;
          line-height: 1.6;
          margin-bottom: 24px;
          flex-grow: 1;
        }
        
        .brand-card-footer {
          width: 100%;
        }
        .btn-brand-book {
          display: block;
          background: transparent;
          color: #cbd5e1;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          font-size: 13px;
          font-weight: 600;
          padding: 10px 16px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-brand-book:hover {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.3);
        }
        .brand-card:hover .btn-brand-book {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.35);
        }
        
        .loader-container {
          text-align: center;
          padding: 80px 0;
          color: #8c96a3;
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
        .empty-results {
          text-align: center;
          padding: 80px 24px;
          background: #131722;
          border: 1px dashed rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          max-width: 600px;
          margin: 0 auto;
        }
        .empty-results svg {
          color: #64748b;
          margin-bottom: 16px;
        }
        .empty-results h3 {
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 8px;
        }
        .empty-results p {
          color: #8c96a3;
          font-size: 14px;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default SupportedBrands;
