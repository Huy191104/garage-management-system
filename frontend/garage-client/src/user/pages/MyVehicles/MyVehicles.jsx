import { useState, useEffect } from "react";
import vehicleService from "../../../shared/services/vehicleService";
import vehicleBrandService from "../../../shared/services/vehicleBrandService";
import customerService from "../../../shared/services/customerService";
import VehicleCard from "../../components/VehicleCard";
import { useToast } from "../../../shared/components/common/Toast";

function MyVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const { showToast } = useToast();
  const user = JSON.parse(sessionStorage.getItem("user") || "null");

  // New vehicle form state
  const [form, setForm] = useState({
    licensePlate: "",
    brandId: "",
    model: "",
    year: new Date().getFullYear(),
    chassisNumber: ""
  });

  const brandBrandRes = async () => {
    try {
      const res = await vehicleBrandService.getAll();
      return res.data.data || [];
    } catch {
      return [];
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [vehicleRes, brandRes] = await Promise.all([
        vehicleService.getAll().catch(() => ({ data: { data: [] } })),
        brandBrandRes()
      ]);
      setBrands(brandRes);
      
      const allVehicles = vehicleRes.data.data || [];
      // Filter vehicles belonging to this user
      const filtered = allVehicles.filter(v => 
        v.customerId === user?.customerId
      );
      setVehicles(filtered);
    } catch (err) {
      console.error(err);
      showToast("Lỗi", "Không thể tải danh sách xe cá nhân.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.licensePlate || !form.brandId || !form.model) {
      showToast("Lỗi", "Vui lòng nhập đầy đủ biển số, hãng xe và mẫu xe.", "error");
      return;
    }

    setSubmitting(true);
    try {
      // Find or create customer for this user
      let customerId = user?.customerId;
      
      // Let's verify if customer exists
      const custRes = await customerService.getAll().catch(() => ({ data: { data: [] } }));
      const allCusts = custRes.data.data || [];
      const match = allCusts.find(c => 
        c.fullName?.toLowerCase() === user?.fullName?.toLowerCase() ||
        c.email?.toLowerCase() === user?.email?.toLowerCase()
      );

      if (match) {
        customerId = match.id;
      } else {
        // Create customer record
        const newCust = await customerService.create({
          fullName: user?.fullName || "Khách hàng",
          phone: "0900000000",
          email: user?.email || "email@client.com",
          address: "Giao dịch trực tuyến"
        });
        customerId = newCust.data.data.id;
      }

      await vehicleService.create({
        licensePlate: form.licensePlate.trim().toUpperCase(),
        brandId: Number(form.brandId),
        model: form.model,
        year: Number(form.year),
        chassisNumber: form.chassisNumber || `CH-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        customerId: customerId
      });

      showToast("Thành công", "Đã thêm phương tiện của bạn thành công.", "success");
      setShowAddForm(false);
      setForm({
        licensePlate: "",
        brandId: "",
        model: "",
        year: new Date().getFullYear(),
        chassisNumber: ""
      });
      loadData();
    } catch (err) {
      console.error(err);
      showToast("Lỗi", err.response?.data?.message || "Không thể đăng ký xe. Biển số xe có thể đã tồn tại.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="my-vehicles-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Xe Của Bạn</h1>
          <p>Quản lý danh sách phương tiện cá nhân đăng ký sửa chữa tại GMS</p>
        </div>
      </div>

      <div className="portal-container">
        <div className="section-toolbar-row">
          <h2>Danh sách xe đã đăng ký ({vehicles.length})</h2>
          <button onClick={() => setShowAddForm(!showAddForm)} className="btn-toggle-add">
            {showAddForm ? "Hủy đăng ký" : "Đăng ký xe mới"}
          </button>
        </div>

        {/* Add Form Dropdown */}
        {showAddForm && (
          <div className="add-vehicle-form-card">
            <h3>Đăng ký xe mới vào tài khoản</h3>
            <form onSubmit={handleSubmit} className="add-vehicle-form">
              <div className="form-grid-vehicles">
                <div className="field">
                  <label>Biển số xe *</label>
                  <input type="text" name="licensePlate" value={form.licensePlate} onChange={handleInputChange} required placeholder="Ví dụ: 29A-88888" />
                </div>
                <div className="field">
                  <label>Hãng xe *</label>
                  <select name="brandId" value={form.brandId} onChange={handleInputChange} required className="form-select-input">
                    <option value="">-- Chọn hãng xe --</option>
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Mẫu xe (Model) *</label>
                  <input type="text" name="model" value={form.model} onChange={handleInputChange} required placeholder="Ví dụ: Fortuner, Accent..." />
                </div>
                <div className="field">
                  <label>Năm sản xuất</label>
                  <input type="number" name="year" value={form.year} onChange={handleInputChange} />
                </div>
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label>Số khung (Chassis Number - Tùy chọn)</label>
                  <input type="text" name="chassisNumber" value={form.chassisNumber} onChange={handleInputChange} placeholder="Nhập số khung" />
                </div>
              </div>
              <button type="submit" className="btn-save-vehicle" disabled={submitting}>
                {submitting ? "Đang xử lý..." : "Lưu phương tiện"}
              </button>
            </form>
          </div>
        )}

        {/* Vehicles Grid */}
        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải danh sách xe...</p>
          </div>
        ) : vehicles.length === 0 ? (
          <div className="empty-results">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
              <rect x="1" y="3" width="15" height="13" rx="2"/>
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/>
              <circle cx="5.5" cy="18.5" r="2.5"/>
              <circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            <h3>Tài khoản chưa có xe nào</h3>
            <p>Nhấp vào "Đăng ký xe mới" để thêm thông tin xe của bạn hoặc đặt lịch dịch vụ lần đầu.</p>
          </div>
        ) : (
          <div className="vehicles-grid-container">
            {vehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        .my-vehicles-portal-page {
          background: var(--bg-subtle);
          padding-bottom: 80px;
          min-height: 500px;
        }
        .page-header-banner {
          background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
          border-bottom: 2px solid var(--primary);
          padding: 60px 24px;
          text-align: center;
          color: #fff;
        }
        .banner-content h1 {
          font-size: 32px;
          font-weight: 800;
          margin-bottom: 12px;
        }
        .banner-content p {
          color: #cbd5e1;
          font-size: 15px;
        }
        .portal-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 24px 0 24px;
        }
        .section-toolbar-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 30px;
        }
        .section-toolbar-row h2 {
          font-size: 20px;
          font-weight: 800;
          color: var(--text-main);
        }
        .btn-toggle-add {
          background: var(--primary);
          color: #fff;
          border: none;
          padding: 10px 20px;
          font-weight: 600;
          font-size: 13px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
        }
        .btn-toggle-add:hover {
          background: var(--primary-hover);
        }
        .add-vehicle-form-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 24px;
          margin-bottom: 40px;
          box-shadow: var(--shadow-sm);
        }
        .add-vehicle-form-card h3 {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 20px;
          color: var(--text-main);
        }
        .form-grid-vehicles {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 20px;
        }
        @media (max-width: 576px) {
          .form-grid-vehicles {
            grid-template-columns: 1fr;
          }
        }
        .field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .field label {
          font-size: 13px;
          font-weight: 600;
          color: var(--text-secondary);
        }
        .field input, .field select, .form-select-input {
          padding: 10px 14px;
          border: 1.5px solid var(--border);
          border-radius: var(--radius-md);
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: var(--bg-card);
          color: var(--text-main);
          transition: var(--transition);
        }
        .field input:focus, .field select:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px var(--primary-mid);
        }
        .btn-save-vehicle {
          background: var(--primary-mid);
          color: var(--primary);
          border: 1px solid rgba(255, 106, 26, 0.2);
          width: 100%;
          padding: 12px;
          font-weight: 700;
          font-size: 14px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition);
        }
        .btn-save-vehicle:hover {
          background: var(--primary);
          color: #fff;
        }
        .vehicles-grid-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 30px;
        }
        .loader-container {
          text-align: center;
          padding: 80px 0;
          color: var(--text-muted);
        }
        .loader-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid var(--border);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 16px auto;
        }
        .empty-results {
          text-align: center;
          padding: 60px 24px;
          background: var(--bg-card);
          border: 1px dashed var(--border);
          border-radius: var(--radius-lg);
          max-width: 600px;
          margin: 0 auto;
        }
        .empty-results svg {
          color: var(--text-muted);
          margin-bottom: 16px;
        }
        .empty-results h3 {
          font-size: 18px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 8px;
        }
        .empty-results p {
          color: var(--text-muted);
          font-size: 14px;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default MyVehicles;
