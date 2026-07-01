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
        <div className="info-row">
          <span className="info-label">Số khung:</span>
          <span className="info-val code-val">{vehicle.chassisNumber || "N/A"}</span>
        </div>
      </div>

      <div className="vehicle-card-actions">
        <Link to={`/repair-tracking?plate=${vehicle.licensePlate}`} className="btn-track-vehicle">
          Theo dõi sửa chữa
        </Link>
      </div>

      <style>{`
        .vehicle-card-client {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 20px;
          box-shadow: var(--shadow-sm);
          transition: var(--transition);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .vehicle-card-client:hover {
          box-shadow: var(--shadow-md);
          border-color: rgba(255, 106, 26, 0.2);
        }
        .vehicle-plate-wrap {
          background: linear-gradient(135deg, #1e293b, #0f172a);
          border: 3px solid #e2e8f0;
          border-radius: var(--radius-md);
          padding: 10px;
          text-align: center;
          color: #fff;
          box-shadow: var(--shadow-xs);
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
          color: #fff;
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
          border-bottom: 1px dashed var(--border);
          padding-bottom: 6px;
        }
        .info-label {
          color: var(--text-muted);
        }
        .info-val {
          color: var(--text-main);
          font-weight: 600;
        }
        .code-val {
          font-family: monospace;
          color: var(--text-secondary);
        }
        .vehicle-card-actions {
          margin-top: 8px;
        }
        .btn-track-vehicle {
          display: block;
          text-align: center;
          background: var(--primary-mid);
          color: var(--primary);
          border: 1px solid rgba(255, 106, 26, 0.2);
          font-size: 13px;
          font-weight: 600;
          padding: 8px;
          border-radius: var(--radius-md);
          text-decoration: none;
          transition: var(--transition);
        }
        .btn-track-vehicle:hover {
          background: var(--primary);
          color: #fff;
          box-shadow: var(--shadow-primary);
        }
      `}</style>
    </div>
  );
}

export default VehicleCard;
