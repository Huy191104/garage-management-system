import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import newsService from "../../../shared/services/newsService";

function NewsDetailPage() {
  const { slugOrId } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      setLoading(true);
      try {
        let res;
        // Try by slug first, fall back to id
        if (isNaN(Number(slugOrId))) {
          res = await newsService.getBySlug(slugOrId);
        } else {
          res = await newsService.getById(slugOrId);
        }
        setArticle(res.data.data);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slugOrId]);

  const formatDate = (dt) => {
    if (!dt) return "";
    return new Date(dt).toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
  };

  if (loading) {
    return (
      <div className="nd-page">
        <div className="nd-container">
          <div className="nd-skeleton-title" />
          <div className="nd-skeleton-meta" />
          <div className="nd-skeleton-img" />
          <div className="nd-skeleton-body">
            {[1,2,3,4,5].map(i => <div key={i} className="nd-skeleton-line" style={{ width: `${60 + Math.random()*35}%` }} />)}
          </div>
        </div>
        <style>{skeletonStyle}</style>
      </div>
    );
  }

  if (notFound || !article) {
    return (
      <div className="nd-page">
        <div className="nd-container" style={{ textAlign: "center", padding: "80px 24px" }}>
          <svg viewBox="0 0 24 24" width="64" height="64" stroke="#ff8c3a" strokeWidth="1.5" fill="none" style={{ marginBottom: "24px", opacity: 0.5 }}>
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <h2 style={{ color: "#fff", fontSize: "22px", marginBottom: "12px" }}>Không tìm thấy bài viết</h2>
          <p style={{ color: "#64748b", marginBottom: "24px" }}>Bài viết này không tồn tại hoặc đã bị xóa.</p>
          <Link to="/news" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "linear-gradient(135deg,#ff8c3a,#ff5500)", color: "#fff", padding: "12px 24px", borderRadius: "10px", textDecoration: "none", fontWeight: 700 }}>
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            Quay lại tin tức
          </Link>
        </div>
        <style>{ndStyles}</style>
      </div>
    );
  }

  return (
    <div className="nd-page">
      {/* Breadcrumb */}
      <div className="nd-breadcrumb">
        <Link to="/home" className="nd-bc-link">Trang chủ</Link>
        <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="9 18 15 12 9 6"/></svg>
        <Link to="/news" className="nd-bc-link">Tin tức</Link>
        {article.categoryName && (
          <>
            <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="9 18 15 12 9 6"/></svg>
            <Link to={`/news?category=${article.categoryId}`} className="nd-bc-link">{article.categoryName}</Link>
          </>
        )}
        <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none"><polyline points="9 18 15 12 9 6"/></svg>
        <span className="nd-bc-current">{article.title}</span>
      </div>

      <div className="nd-container">
        {/* Article Header */}
        <header className="nd-header">
          {article.categoryName && (
            <Link to={`/news?category=${article.categoryId}`} className="nd-category-tag">
              {article.categoryName}
            </Link>
          )}
          <h1 className="nd-title">{article.title}</h1>
          <div className="nd-meta">
            <span className="nd-meta-item">
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              {formatDate(article.createdAt)}
            </span>
            {article.authorName && (
              <span className="nd-meta-item">
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                {article.authorName}
              </span>
            )}
          </div>
        </header>

        {/* Featured Image */}
        {article.image && (
          <div className="nd-featured-img">
            <img src={article.image} alt={article.title} />
          </div>
        )}

        {/* Content */}
        <div className="nd-content ql-content" dangerouslySetInnerHTML={{ __html: article.content || "<p>Chưa có nội dung.</p>" }} />

        {/* Footer Nav */}
        <div className="nd-footer-nav">
          <Link to="/news" className="nd-back-btn">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
            Quay lại danh sách tin tức
          </Link>
        </div>
      </div>

      <style>{ndStyles}</style>
      <style>{skeletonStyle}</style>
    </div>
  );
}

const ndStyles = `
  .nd-page {
    background: #0b0d10;
    min-height: 100vh;
    color: #fff;
    font-family: 'Inter', sans-serif;
    padding-bottom: 80px;
  }
  .nd-breadcrumb {
    max-width: 820px;
    margin: 0 auto;
    padding: 24px 24px 0;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12.5px;
    color: #475569;
    flex-wrap: wrap;
  }
  .nd-bc-link {
    color: #64748b;
    text-decoration: none;
    transition: color 0.15s;
  }
  .nd-bc-link:hover { color: #ff8c3a; }
  .nd-bc-current {
    color: #94a3b8;
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .nd-container {
    max-width: 820px;
    margin: 0 auto;
    padding: 0 24px;
  }
  .nd-header {
    padding: 32px 0 28px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    margin-bottom: 32px;
  }
  .nd-category-tag {
    display: inline-block;
    background: rgba(255,106,26,0.12);
    border: 1px solid rgba(255,106,26,0.25);
    color: #ff8c3a;
    font-size: 11.5px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 9999px;
    text-decoration: none;
    margin-bottom: 16px;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    transition: all 0.15s;
  }
  .nd-category-tag:hover { background: rgba(255,106,26,0.2); }
  .nd-title {
    font-size: 32px;
    font-weight: 900;
    line-height: 1.3;
    letter-spacing: -0.5px;
    color: #fff;
    margin: 0 0 20px;
  }
  @media (max-width: 640px) { .nd-title { font-size: 24px; } }
  .nd-meta {
    display: flex;
    align-items: center;
    gap: 20px;
    flex-wrap: wrap;
  }
  .nd-meta-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: #475569;
  }
  .nd-featured-img {
    margin-bottom: 36px;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.06);
  }
  .nd-featured-img img {
    width: 100%;
    max-height: 480px;
    object-fit: cover;
    display: block;
  }
  /* Rich text content styles */
  .nd-content {
    font-size: 15.5px;
    line-height: 1.8;
    color: #c8d6e5;
    margin-bottom: 48px;
  }
  .nd-content h1,.nd-content h2,.nd-content h3 {
    color: #fff;
    margin: 28px 0 14px;
    font-weight: 800;
    line-height: 1.3;
  }
  .nd-content h1 { font-size: 26px; }
  .nd-content h2 { font-size: 22px; }
  .nd-content h3 { font-size: 18px; }
  .nd-content p { margin: 0 0 18px; }
  .nd-content ul, .nd-content ol {
    margin: 0 0 18px;
    padding-left: 24px;
  }
  .nd-content li { margin-bottom: 8px; }
  .nd-content strong { color: #fff; font-weight: 700; }
  .nd-content em { color: #94a3b8; }
  .nd-content blockquote {
    border-left: 4px solid #ff8c3a;
    padding: 12px 20px;
    margin: 20px 0;
    background: rgba(255,140,58,0.05);
    border-radius: 0 8px 8px 0;
    color: #94a3b8;
    font-style: italic;
  }
  .nd-content pre {
    background: #131722;
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    padding: 16px 20px;
    overflow-x: auto;
    font-size: 13.5px;
    margin: 20px 0;
  }
  .nd-content img {
    max-width: 100%;
    border-radius: 10px;
    margin: 16px 0;
  }
  .nd-content a { color: #ff8c3a; text-decoration: underline; }
  .nd-footer-nav {
    border-top: 1px solid rgba(255,255,255,0.06);
    padding-top: 24px;
  }
  .nd-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #94a3b8;
    font-size: 13.5px;
    font-weight: 600;
    text-decoration: none;
    transition: color 0.2s;
  }
  .nd-back-btn:hover { color: #ff8c3a; }
`;

const skeletonStyle = `
  .nd-skeleton-title {
    height: 36px;
    background: linear-gradient(90deg, #131722 25%, #1a1f2e 50%, #131722 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 8px;
    width: 80%;
    margin: 32px 0 16px;
  }
  .nd-skeleton-meta {
    height: 14px;
    width: 40%;
    background: linear-gradient(90deg, #131722 25%, #1a1f2e 50%, #131722 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 4px;
    margin-bottom: 28px;
  }
  .nd-skeleton-img {
    height: 320px;
    border-radius: 16px;
    background: linear-gradient(90deg, #131722 25%, #1a1f2e 50%, #131722 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    margin-bottom: 28px;
  }
  .nd-skeleton-body { display: flex; flex-direction: column; gap: 12px; }
  .nd-skeleton-line {
    height: 14px;
    border-radius: 4px;
    background: linear-gradient(90deg, #131722 25%, #1a1f2e 50%, #131722 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
  }
  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
`;

export default NewsDetailPage;
