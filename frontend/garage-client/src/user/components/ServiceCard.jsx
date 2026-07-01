import { Link } from "react-router-dom";

function ServiceCard({ service }) {
  return (
    <div className="service-card">
      <div className="service-card-header">
        <span className="category-badge">{service.categoryName || "Dịch vụ"}</span>
        <h3 className="service-name">{service.serviceName}</h3>
      </div>
      <p className="service-description">{service.description || "Chăm sóc và bảo trì chuyên nghiệp cho chiếc xe của bạn."}</p>
      <div className="service-card-footer">
        <div className="service-price">
          <span className="price-label">Giá dịch vụ</span>
          <span className="price-val">{Number(service.price || 0).toLocaleString("vi-VN")}đ</span>
        </div>
        <Link to={`/booking?serviceId=${service.id}`} className="btn-book-now">
          Đặt lịch
        </Link>
      </div>

      <style>{`
        .service-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 24px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: var(--shadow-sm);
          transition: var(--transition);
          position: relative;
          overflow: hidden;
        }
        .service-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          background: var(--primary);
          opacity: 0;
          transition: var(--transition);
        }
        .service-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-md);
          border-color: rgba(255, 106, 26, 0.3);
        }
        .service-card:hover::before {
          opacity: 1;
        }
        .category-badge {
          display: inline-block;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--primary);
          background: var(--primary-light);
          padding: 4px 10px;
          border-radius: var(--radius-sm);
          margin-bottom: 12px;
        }
        .service-name {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-main);
          margin: 0 0 10px 0;
          line-height: 1.3;
        }
        .service-description {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 20px;
          flex-grow: 1;
        }
        .service-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--border);
          padding-top: 16px;
        }
        .service-price {
          display: flex;
          flex-direction: column;
        }
        .price-label {
          font-size: 11px;
          color: var(--text-muted);
          text-transform: uppercase;
        }
        .price-val {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-main);
        }
        .btn-book-now {
          background: var(--primary);
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: var(--transition);
        }
        .btn-book-now:hover {
          background: var(--primary-hover);
          box-shadow: var(--shadow-primary);
        }
      `}</style>
    </div>
  );
}

export default ServiceCard;
