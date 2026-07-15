import { Link } from "react-router-dom";

function ServiceCard({ service }) {
  return (
    <div className="service-card">
      <div className="service-card-header">
        <span className="category-badge">{service.categoryName || "Dịch vụ"}</span>
        <h3 className="service-name">
          <Link to={`/services/${service.id}`} className="service-name-link">
            {service.serviceName}
          </Link>
        </h3>
      </div>
      <p className="service-description">{service.description || "Chăm sóc và bảo trì chuyên nghiệp cho chiếc xe của bạn."}</p>
      <div className="service-card-footer">
        <div className="service-price">
          <span className="price-label">Giá dịch vụ</span>
          <span className="price-val">{Number(service.price || 0).toLocaleString("vi-VN")}đ</span>
        </div>
        <div className="card-actions-wrapper" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <Link to={`/services/${service.id}`} className="btn-view-details">
            Chi tiết
          </Link>
          <Link to={`/booking?serviceId=${service.id}`} className="btn-book-now">
            Đặt lịch
          </Link>
        </div>
      </div>

      <style>{`
        .service-card {
          background: #131722;
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-top: 3px solid transparent;
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          position: relative;
          overflow: hidden;
        }
        .service-card:hover {
          transform: translateY(-5px);
          border-top-color: var(--primary);
          border-color: rgba(255, 106, 26, 0.25);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.5), 0 0 15px rgba(255, 85, 0, 0.1);
        }
        .category-badge {
          display: inline-block;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #ff8c3a;
          background: rgba(255, 106, 26, 0.12);
          padding: 4px 10px;
          border-radius: var(--radius-sm);
          margin-bottom: 12px;
          width: fit-content;
        }
        .service-name {
          font-size: 18px;
          font-weight: 700;
          margin: 0 0 10px 0;
          line-height: 1.3;
        }
        .service-name-link {
          color: #ffffff;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .service-name-link:hover {
          color: #ff8c3a;
        }
        .service-description {
          font-size: 13.5px;
          color: #94a3b8;
          line-height: 1.6;
          margin-bottom: 20px;
          flex-grow: 1;
        }
        .service-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 16px;
        }
        .service-price {
          display: flex;
          flex-direction: column;
        }
        .price-label {
          font-size: 11px;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .price-val {
          font-size: 18px;
          font-weight: 800;
          color: #ffffff;
        }
        .btn-view-details {
          background: transparent;
          color: #cbd5e1;
          border: 1.5px solid rgba(255, 255, 255, 0.15);
          font-size: 13px;
          font-weight: 600;
          padding: 8px 14px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-view-details:hover {
          background: rgba(255, 106, 26, 0.05);
          color: #ff8c3a;
          border-color: #ff8c3a;
        }
        .btn-book-now {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          font-size: 13px;
          font-weight: 700;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-book-now:hover {
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.35);
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
}

export default ServiceCard;
