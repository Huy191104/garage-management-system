import { Link } from "react-router-dom";

function VehicleCard({ vehicle }) {
  return (
    <div className="vehicle-card-client">
      <div className="vehicle-plate-wrap">
        <div className="plate-logo">GMS GARA</div>
        <div className="plate-number">{vehicle.licensePlate}</div>
      </div>

      <div className="vehicle-info-details">
        <div className="info-row">
          <span className="info-label">Hãng & Mẫu xe:</span>
          <span className="info-val">{vehicle.brandName} {vehicle.model}</span>
        </div>
        <div className="info-row">
          <span className="info-label">Năm sản xuất:</span>
          <span className="info-val">{vehicle.year || vehicle.modelYear || "N/A"}</span>
        </div>
      </div>

      <div className="vehicle-card-actions">
        <Link to={`/repair-tracking?plate=${vehicle.licensePlate}`} className="btn-track-vehicle">
          Theo dõi sửa chữa
        </Link>
      </div>

      <style>{`
        .vehicle-card-client {
          background: #1a2035;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: var(--radius-lg);
          padding: 20px;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .vehicle-card-client:hover {
          border-color: rgba(255, 140, 58, 0.25);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
          transform: translateY(-2px);
        }
        .vehicle-plate-wrap {
          background: linear-gradient(135deg, #1e293b, #0f172a);
          border: 3px solid rgba(255, 255, 255, 0.15);
          border-radius: var(--radius-md);
          padding: 10px;
          text-align: center;
          color: #fff;
        }
        .plate-logo {
          font-size: 9px;
          letter-spacing: 2px;
          color: #94a3b8;
          font-weight: 700;
          margin-bottom: 2px;
        }
        .plate-number {
          font-family: 'Courier New', Courier, monospace;
          font-size: 22px;
          font-weight: 800;
          letter-spacing: 2px;
          color: #ffffff;
        }
        .vehicle-info-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
          font-size: 13px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.06);
          padding-bottom: 6px;
        }
        .info-label {
          color: #6b7280;
        }
        .info-val {
          color: #e2e8f0;
          font-weight: 600;
        }
        .vehicle-card-actions {
          margin-top: 4px;
        }
        .btn-track-vehicle {
          display: block;
          text-align: center;
          background: rgba(255, 140, 58, 0.1);
          color: #ff8c3a;
          border: 1px solid rgba(255, 140, 58, 0.2);
          font-size: 13px;
          font-weight: 600;
          padding: 9px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-track-vehicle:hover {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border-color: transparent;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.25);
        }
      `}</style>
    </div>
  );
}

export default VehicleCard;
