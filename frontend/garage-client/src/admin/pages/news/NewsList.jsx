import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import newsService from "../../../shared/services/newsService";
import newsCategoryService from "../../../shared/services/newsCategoryService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function NewsList() {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      const [newsRes, catRes] = await Promise.all([
        newsService.getAll(),
        newsCategoryService.getAll(),
      ]);
      setNews(newsRes.data.data || []);
      setCategories(catRes.data.data || []);
    } catch {
      showToast("Thất bại", "Không thể tải dữ liệu tin tức.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleToggleStatus = async (row) => {
    try {
      const newStatus = row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await newsService.update(row.id, {
        title: row.title, slug: row.slug, content: row.content,
        image: row.image, status: newStatus,
        categoryId: row.categoryId, authorId: row.authorId,
      });
      showToast("Thành công", `Đã ${newStatus === "ACTIVE" ? "kích hoạt" : "ẩn"} bài viết.`, "success");
      loadData();
    } catch {
      showToast("Thất bại", "Không thể cập nhật trạng thái.", "error");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await newsService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa bài viết.", "success");
      loadData();
    } catch {
      showToast("Thất bại", "Không thể xóa bài viết.", "error");
    } finally {
      setDeleteModal({ isOpen: false, id: null });
    }
  };

  const formatDate = (dt) => {
    if (!dt) return "—";
    return new Date(dt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  };

  const filtered = news.filter(n => {
    const matchKw = !keyword.trim() ||
      n.title?.toLowerCase().includes(keyword.toLowerCase()) ||
      n.categoryName?.toLowerCase().includes(keyword.toLowerCase());
    const matchStatus = !filterStatus || n.status === filterStatus;
    const matchCat = !filterCategory || String(n.categoryId) === filterCategory;
    return matchKw && matchStatus && matchCat;
  });

  const paginated = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const columns = [
    {
      header: "#",
      field: "id",
      width: "55px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span>,
    },
    {
      header: "Ảnh",
      field: "image",
      width: "90px",
      render: (row) => (
        <div style={{ width: "72px", height: "48px", borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
          {row.image
            ? <img src={row.image} alt={row.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg viewBox="0 0 24 24" width="20" height="20" stroke="var(--text-muted)" strokeWidth="1.5" fill="none"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
              </div>
          }
        </div>
      ),
    },
    {
      header: "Tiêu đề",
      field: "title",
      render: (row) => (
        <div>
          <span className="row-primary-text" style={{ display: "block" }}>{row.title}</span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "monospace" }}>{row.slug}</span>
        </div>
      ),
    },
    {
      header: "Danh mục",
      field: "categoryName",
      width: "150px",
      render: (row) => (
        <span style={{ fontSize: "12px", background: "var(--bg-subtle)", border: "1px solid var(--border)", padding: "3px 8px", borderRadius: "4px" }}>
          {row.categoryName || "Chưa phân loại"}
        </span>
      ),
    },
    {
      header: "Ngày tạo",
      field: "createdAt",
      width: "110px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{formatDate(row.createdAt)}</span>,
    },
    {
      header: "Trạng thái",
      field: "status",
      width: "150px",
      render: (row) => {
        const isActive = row.status === "ACTIVE";
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={() => handleToggleStatus(row)}
              style={{ width: "44px", height: "22px", borderRadius: "11px", background: isActive ? "var(--success, #10b981)" : "rgba(255,255,255,0.12)", border: "1px solid var(--border)", cursor: "pointer", padding: "3px", position: "relative", display: "flex", alignItems: "center", transition: "all 0.25s ease", outline: "none", boxShadow: isActive ? "0 0 8px rgba(16,185,129,0.3)" : "none" }}
              title={isActive ? "Đang hiển thị — Click để ẩn" : "Đang ẩn — Click để hiển thị"}
            >
              <span style={{ width: "14px", height: "14px", borderRadius: "50%", background: "#fff", position: "absolute", left: "3px", transform: isActive ? "translateX(22px)" : "translateX(0)", transition: "transform 0.25s cubic-bezier(0.16,1,0.3,1)", boxShadow: "0 1px 3px rgba(0,0,0,0.3)" }} />
            </button>
            <span style={{ fontSize: "13px", fontWeight: 600, color: isActive ? "var(--success, #10b981)" : "var(--text-muted)" }}>
              {isActive ? "Hiển thị" : "Ẩn"}
            </span>
          </div>
        );
      },
    },
  ];

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/news/edit/${row.id}`} title="Sửa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => setDeleteModal({ isOpen: true, id: row.id })} title="Xóa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
        Xóa
      </button>
    </>
  );

  return (
    <div className="page-card">
      <div className="page-header">
        <div className="page-header-info">
          <div className="page-header-icon">
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2z"/>
              <path d="M4 6V2"/>
              <line x1="9" y1="9" x2="15" y2="9"/>
              <line x1="9" y1="13" x2="15" y2="13"/>
              <line x1="9" y1="17" x2="12" y2="17"/>
            </svg>
          </div>
          <div>
            <h2>Quản lý Tin tức</h2>
            <p>Tạo và quản lý các bài viết tin tức, thông báo của garage</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/news/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm bài viết
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 360 }}>
          <div className="search-bar-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm bài viết..." value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(0); }} />
        </div>

        <select
          value={filterStatus}
          onChange={(e) => { setFilterStatus(e.target.value); setPage(0); }}
          style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-subtle)", color: "var(--text-main)", fontSize: "13px", cursor: "pointer" }}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang hiển thị</option>
          <option value="INACTIVE">Đang ẩn</option>
        </select>

        <select
          value={filterCategory}
          onChange={(e) => { setFilterCategory(e.target.value); setPage(0); }}
          style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-subtle)", color: "var(--text-main)", fontSize: "13px", cursor: "pointer" }}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map(c => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </select>

        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `${filtered.length} bài viết`}
        </div>
      </div>

      <DataTable columns={columns} data={paginated} loading={loading} actions={renderActions} emptyMessage="Chưa có bài viết nào. Hãy tạo bài viết đầu tiên." />

      {!loading && filtered.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filtered.length} onPageChange={setPage} />
      )}

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Xóa bài viết"
        message="Bạn có chắc chắn muốn xóa bài viết này không? Thao tác này không thể hoàn tác."
        confirmText="Xóa bài viết"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModal({ isOpen: false, id: null })}
        type="danger"
      />
    </div>
  );
}

export default NewsList;
