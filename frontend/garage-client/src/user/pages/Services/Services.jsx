import { useState, useEffect } from "react";
import repairServiceService from "../../../shared/services/repairServiceService";
import serviceCategoryService from "../../../shared/services/serviceCategoryService";
import ServiceCard from "../../components/ServiceCard";

function Services() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const loadData = async () => {
    setLoading(true);
    try {
      const [serviceRes, categoryRes] = await Promise.all([
        repairServiceService.getAll({ size: 100 }).catch(() => ({ data: { data: [] } })),
        serviceCategoryService.getAll().catch(() => ({ data: { data: [] } }))
      ]);
      setServices(serviceRes.data.data || []);
      setCategories(categoryRes.data.data || []);
    } catch (err) {
      console.error("Lỗi khi tải dịch vụ:", err);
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

  const filteredServices = services.filter((s) => {
    const matchesSearch = s.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
                          s.description?.toLowerCase().includes(search.toLowerCase());
    
    // Category filter matching
    // Handle both cases where s.categoryName matches category name OR categoryId checks
    let matchesCategory = true;
    if (selectedCategory !== "ALL") {
      matchesCategory = String(s.categoryName || "").trim().toLowerCase() === selectedCategory.toLowerCase() ||
                        String(s.categoryId || "") === selectedCategory;
    }
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="services-portal-page">
      <div className="page-header-banner">
        <div className="banner-content">
          <h1>Danh Mục Dịch Vụ Sửa Chữa</h1>
          <p>Tham khảo và tìm kiếm bảng giá dịch vụ bảo dưỡng, sửa chữa ô tô chuyên nghiệp của chúng tôi</p>
        </div>
      </div>

      <div className="portal-container">
        {/* Search and Filter Row */}
        <div className="filter-controls-row">
          <div className="search-box-client">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input
              type="text"
              placeholder="Tìm kiếm dịch vụ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="categories-filter-wrap">
            <button
              className={`filter-btn ${selectedCategory === "ALL" ? "active" : ""}`}
              onClick={() => setSelectedCategory("ALL")}
            >
              Tất cả
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={`filter-btn ${selectedCategory === String(c.id) || selectedCategory === c.name ? "active" : ""}`}
                onClick={() => setSelectedCategory(c.name || String(c.id))}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="loader-container">
            <div className="loader-spinner"></div>
            <p>Đang tải danh sách dịch vụ...</p>
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="empty-results">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <h3>Không tìm thấy dịch vụ nào</h3>
            <p>Vui lòng thử lại với từ khóa tìm kiếm hoặc danh mục khác.</p>
          </div>
        ) : (
          <div className="services-grid-container">
            {filteredServices.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        .services-portal-page {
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
        .banner-content {
          max-width: 800px;
          margin: 0 auto;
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
        .filter-controls-row {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 40px;
        }
        @media (min-width: 768px) {
          .filter-controls-row {
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }
        }
        .search-box-client {
          position: relative;
          width: 100%;
          max-width: 350px;
        }
        .search-box-client svg {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
        }
        .search-box-client input {
          width: 100%;
          padding: 10px 14px 10px 42px;
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          font-size: 14px;
          background: var(--bg-card);
          color: var(--text-main);
          outline: none;
          transition: var(--transition);
        }
        .search-box-client input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 2px var(--primary-mid);
        }
        .categories-filter-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .filter-btn {
          background: var(--bg-card);
          border: 1px solid var(--border);
          color: var(--text-secondary);
          padding: 8px 16px;
          border-radius: var(--radius-md);
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
        }
        .filter-btn:hover {
          background: var(--bg-subtle);
          color: var(--primary);
        }
        .filter-btn.active {
          background: var(--primary);
          border-color: var(--primary);
          color: #fff;
          font-weight: 600;
        }
        .services-grid-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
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
          padding: 80px 24px;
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

export default Services;
