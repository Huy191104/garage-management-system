import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import newsService from "../../../shared/services/newsService";
import newsCategoryService from "../../../shared/services/newsCategoryService";

function NewsListPage() {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "";

  useEffect(() => {
    window.scrollTo(0, 0);
    const loadData = async () => {
      setLoading(true);
      try {
        const [newsRes, catRes] = await Promise.all([
          newsService.getActive(),
          newsCategoryService.getAll(),
        ]);
        setNews(newsRes.data.data || []);
        setCategories(catRes.data.data || []);
      } catch {
        setNews([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredNews = selectedCategory
    ? news.filter(n => String(n.categoryId) === selectedCategory)
    : news;

  const formatDate = (dt) => {
    if (!dt) return "";
    return new Date(dt).toLocaleDateString("vi-VN", { day: "2-digit", month: "long", year: "numeric" });
  };

  const stripHtml = (html) => {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&[^;]+;/g, "").slice(0, 160);
  };

  return (
    <div className="news-page-wrapper">
      {/* Hero */}
      <div className="news-hero">
        <div className="news-hero-dots" />
        <div className="news-hero-content">
          <span className="news-hero-tag">Tin tức & Thông báo</span>
          <h1>Cập nhật mới nhất từ<br /><span className="news-highlight">GMS Garage</span></h1>
          <p>Theo dõi các tin tức kỹ thuật, khuyến mãi và thông báo mới nhất của garage chúng tôi.</p>
        </div>
      </div>

      <div className="news-container">
        {/* Category Filter */}
        {categories.length > 0 && (
          <div className="news-category-filter">
            <button
              className={`news-cat-btn ${!selectedCategory ? "active" : ""}`}
              onClick={() => setSearchParams({})}
            >
              Tất cả
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`news-cat-btn ${selectedCategory === String(cat.id) ? "active" : ""}`}
                onClick={() => setSearchParams({ category: String(cat.id) })}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* News Grid */}
        {loading ? (
          <div className="news-loading">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="news-card-skeleton">
                <div className="skeleton-img" />
                <div className="skeleton-body">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line medium" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="news-empty">
            <svg viewBox="0 0 24 24" width="48" height="48" stroke="currentColor" strokeWidth="1.5" fill="none">
              <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z"/>
              <path d="M4 6V2"/>
              <line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/>
            </svg>
            <p>Chưa có bài viết nào trong danh mục này.</p>
          </div>
        ) : (
          <div className="news-grid">
            {filteredNews.map((article, i) => (
              <Link key={article.id} to={`/news/${article.slug || article.id}`} className={`news-card ${i === 0 ? "news-card-featured" : ""}`}>
                <div className="news-card-img-wrap">
                  {article.image ? (
                    <img src={article.image} alt={article.title} className="news-card-img" />
                  ) : (
                    <div className="news-card-img-placeholder">
                      <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" strokeWidth="1.5" fill="none">
                        <rect x="3" y="3" width="18" height="18" rx="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
                    </div>
                  )}
                  {article.categoryName && (
                    <span className="news-card-category">{article.categoryName}</span>
                  )}
                </div>
                <div className="news-card-body">
                  <h3 className="news-card-title">{article.title}</h3>
                  <p className="news-card-excerpt">{stripHtml(article.content)}</p>
                  <div className="news-card-meta">
                    <span className="news-card-date">
                      <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                        <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                        <line x1="3" y1="10" x2="21" y2="10"/>
                      </svg>
                      {formatDate(article.createdAt)}
                    </span>
                    {article.authorName && (
                      <span className="news-card-author">
                        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                          <circle cx="12" cy="7" r="4"/>
                        </svg>
                        {article.authorName}
                      </span>
                    )}
                    <span className="news-card-readmore">
                      Đọc thêm
                      <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2.5" fill="none">
                        <line x1="5" y1="12" x2="19" y2="12"/>
                        <polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .news-page-wrapper {
          background: #0b0d10;
          min-height: 100vh;
          color: #fff;
          font-family: 'Inter', sans-serif;
          padding-bottom: 80px;
        }

        /* Hero */
        .news-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0d1117 0%, #0b0d10 60%, #10141e 100%);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding: 72px 24px 60px;
          text-align: center;
        }
        .news-hero-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,140,58,0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
        }
        .news-hero-content {
          position: relative;
          z-index: 1;
          max-width: 640px;
          margin: 0 auto;
        }
        .news-hero-tag {
          display: inline-block;
          background: rgba(255,140,58,0.1);
          border: 1px solid rgba(255,140,58,0.2);
          color: #ff8c3a;
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 0.5px;
          padding: 6px 14px;
          border-radius: 9999px;
          margin-bottom: 20px;
          text-transform: uppercase;
        }
        .news-hero-content h1 {
          font-size: 38px;
          font-weight: 900;
          line-height: 1.2;
          letter-spacing: -1px;
          margin: 0 0 16px;
        }
        .news-highlight {
          background: linear-gradient(135deg, #ff8c3a, #ff5500);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .news-hero-content p {
          font-size: 14.5px;
          color: #8c96a3;
          line-height: 1.7;
          margin: 0;
        }

        /* Container */
        .news-container {
          max-width: 1160px;
          margin: 40px auto 0;
          padding: 0 24px;
        }

        /* Category Filter */
        .news-category-filter {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 36px;
        }
        .news-cat-btn {
          padding: 8px 18px;
          border-radius: 9999px;
          border: 1px solid rgba(255,255,255,0.1);
          background: transparent;
          color: #94a3b8;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .news-cat-btn:hover {
          border-color: rgba(255,140,58,0.3);
          color: #ff8c3a;
        }
        .news-cat-btn.active {
          background: linear-gradient(135deg, #ff8c3a, #ff5500);
          border-color: transparent;
          color: #fff;
          box-shadow: 0 4px 12px rgba(255,85,0,0.3);
        }

        /* Grid */
        .news-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 1024px) { .news-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .news-grid { grid-template-columns: 1fr; } }

        /* Featured card (first item) */
        .news-card-featured {
          grid-column: 1 / -1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0;
        }
        @media (max-width: 768px) {
          .news-card-featured {
            grid-column: 1;
            grid-template-columns: 1fr;
          }
        }
        .news-card-featured .news-card-img-wrap {
          height: 280px;
          border-radius: 16px 0 0 16px;
        }
        @media (max-width: 768px) {
          .news-card-featured .news-card-img-wrap {
            border-radius: 16px 16px 0 0;
            height: 220px;
          }
        }
        .news-card-featured .news-card-body {
          border-radius: 0 16px 16px 0;
          padding: 36px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .news-card-featured .news-card-title {
          font-size: 20px;
          -webkit-line-clamp: 3;
        }
        .news-card-featured .news-card-excerpt {
          display: -webkit-box;
          -webkit-line-clamp: 4;
        }

        /* Card Base */
        .news-card {
          display: block;
          background: #131722;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          overflow: hidden;
          text-decoration: none;
          color: inherit;
          transition: all 0.25s ease;
        }
        .news-card:hover {
          border-color: rgba(255,140,58,0.25);
          transform: translateY(-4px);
          box-shadow: 0 16px 40px rgba(0,0,0,0.4);
        }
        .news-card-img-wrap {
          position: relative;
          height: 200px;
          overflow: hidden;
          background: #1a1f2e;
        }
        .news-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .news-card:hover .news-card-img {
          transform: scale(1.04);
        }
        .news-card-img-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #334155;
        }
        .news-card-category {
          position: absolute;
          top: 12px;
          left: 12px;
          background: rgba(255,106,26,0.9);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 9999px;
          letter-spacing: 0.4px;
          backdrop-filter: blur(4px);
        }
        .news-card-body {
          padding: 20px 24px;
        }
        .news-card-title {
          font-size: 16px;
          font-weight: 800;
          color: #fff;
          margin: 0 0 10px;
          line-height: 1.4;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .news-card-excerpt {
          font-size: 13.5px;
          color: #64748b;
          line-height: 1.6;
          margin: 0 0 16px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .news-card-meta {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .news-card-date, .news-card-author {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: #475569;
        }
        .news-card-readmore {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 700;
          color: #ff8c3a;
          transition: gap 0.2s;
        }
        .news-card:hover .news-card-readmore { gap: 6px; }

        /* Loading Skeleton */
        .news-loading {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 1024px) { .news-loading { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px) { .news-loading { grid-template-columns: 1fr; } }
        .news-card-skeleton {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 16px;
          overflow: hidden;
        }
        .skeleton-img {
          height: 200px;
          background: linear-gradient(90deg, #1a1f2e 25%, #1e2535 50%, #1a1f2e 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }
        .skeleton-body { padding: 20px; }
        .skeleton-line {
          height: 12px;
          border-radius: 6px;
          background: linear-gradient(90deg, #1a1f2e 25%, #1e2535 50%, #1a1f2e 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          margin-bottom: 10px;
        }
        .skeleton-line.short { width: 40%; }
        .skeleton-line.medium { width: 70%; }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* Empty */
        .news-empty {
          text-align: center;
          padding: 80px 24px;
          color: #475569;
        }
        .news-empty svg { margin-bottom: 16px; opacity: 0.4; }
        .news-empty p { font-size: 15px; }
      `}</style>
    </div>
  );
}

export default NewsListPage;
