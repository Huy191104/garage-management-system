import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import repairServiceService from "../../../shared/services/repairServiceService";
import serviceCategoryService from "../../../shared/services/serviceCategoryService";
import ServiceCard from "../../components/ServiceCard";

function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const catParam = searchParams.get("category");

  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(catParam || "ALL");

  useEffect(() => {
    if (catParam) {
      setSelectedCategory(catParam);
    } else {
      setSelectedCategory("ALL");
    }
  }, [catParam]);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    if (cat === "ALL") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", cat);
    }
    setSearchParams(searchParams);
  };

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
          <span className="page-eyebrow" style={{ display: "block", color: "var(--primary)", fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "2px", marginBottom: "12px" }}>DỊCH VỤ CỦA CHÚNG TÔI</span>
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
              onClick={() => handleCategoryChange("ALL")}
            >
              Tất cả
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                className={`filter-btn ${selectedCategory === String(c.id) || selectedCategory === c.name ? "active" : ""}`}
                onClick={() => handleCategoryChange(c.name || String(c.id))}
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
          background: #0b0d10; /* Dark background matching homepage */
          padding-bottom: 80px;
          min-height: 600px;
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
          color: #64748b;
        }
        .search-box-client input {
          width: 100%;
          padding: 10px 14px 10px 42px;
          border: 1.5px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          font-size: 14px;
          background: rgba(255, 255, 255, 0.03);
          color: #fff;
          outline: none;
          transition: all 0.3s ease;
          box-sizing: border-box;
        }
        .search-box-client input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 10px rgba(255, 106, 26, 0.2);
          background: rgba(255, 255, 255, 0.06);
        }
        .categories-filter-wrap {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .filter-btn {
          background: rgba(255, 255, 255, 0.04);
          border: 1.5px solid rgba(255, 255, 255, 0.06);
          color: #94a3b8;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .filter-btn:hover {
          background: rgba(255, 106, 26, 0.08);
          color: var(--primary);
          border-color: rgba(255, 106, 26, 0.3);
        }
        .filter-btn.active {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          border-color: transparent;
          color: #fff;
          font-weight: 700;
          box-shadow: 0 4px 12px rgba(255, 85, 0, 0.3);
        }
        .services-grid-container {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 30px;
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

export default Services;
