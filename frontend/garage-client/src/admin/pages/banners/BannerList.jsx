import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import bannerService from "../../../shared/services/bannerService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function BannerList() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadBanners = async () => {
    setLoading(true);
    try {
      const res = await bannerService.getAll();
      const data = res.data.data || [];
      setBanners(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách banner.", "error");
      setBanners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleSearchChange = (e) => {
    setKeyword(e.target.value);
    setPage(0);
  };

  const openDeleteModal = (id) => setDeleteModal({ isOpen: true, id });
  const closeDeleteModal = () => setDeleteModal({ isOpen: false, id: null });

  const handleDeleteConfirm = async () => {
    if (!deleteModal.id) return;
    try {
      await bannerService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa banner thành công.", "success");
      loadBanners();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa banner.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const handleToggleStatus = async (row) => {
    try {
      const newStatus = row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await bannerService.update(row.id, {
        ...row,
        status: newStatus
      });
      showToast("Thành công", `Đã chuyển trạng thái banner sang ${newStatus === "ACTIVE" ? "Đang hiển thị" : "Ẩn"}.`, "success");
      loadBanners();
    } catch (err) {
      showToast("Thất bại", "Không thể cập nhật trạng thái banner.", "error");
    }
  };

  const columns = [
    {
      header: "#",
      field: "id",
      width: "60px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span>,
    },
    {
      header: "Ảnh Banner",
      field: "imageUrl",
      width: "120px",
      render: (row) => (
        <div style={{ width: "80px", height: "45px", borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
          <img src={row.imageUrl} alt={row.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ),
    },
    {
      header: "Tiêu đề Banner",
      field: "title",
      render: (row) => <span className="row-primary-text">{row.title}</span>,
    },
    {
      header: "Thứ tự",
      field: "sortOrder",
      width: "80px",
      render: (row) => <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>{row.sortOrder}</span>,
    },
    {
      header: "Liên kết nút",
      field: "buttonLink",
      render: (row) => row.buttonLink ? (
        <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          {row.buttonText || "Nút"} &rarr; <code style={{ fontSize: "11px", background: "var(--bg-subtle)", padding: "2px 4px", borderRadius: "3px" }}>{row.buttonLink}</code>
        </span>
      ) : (
        <span className="muted" style={{ fontSize: "13px" }}>Không có liên kết</span>
      ),
    },
    {
      header: "Trạng thái",
      field: "status",
      width: "140px",
      render: (row) => {
        const isActive = row.status === "ACTIVE";
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button
              onClick={() => handleToggleStatus(row)}
              style={{
                width: "44px",
                height: "22px",
                borderRadius: "11px",
                background: isActive ? "var(--success, #10b981)" : "rgba(255, 255, 255, 0.12)",
                border: "1px solid var(--border)",
                cursor: "pointer",
                padding: "3px",
                position: "relative",
                display: "flex",
                alignItems: "center",
                transition: "all 0.25s ease",
                outline: "none",
                boxShadow: isActive ? "0 0 8px rgba(16, 185, 129, 0.3)" : "none"
              }}
              title={isActive ? "Đang hiển thị - Click để ẩn" : "Đang ẩn - Click để hiển thị"}
            >
              <span
                style={{
                  width: "14px",
                  height: "14px",
                  borderRadius: "50%",
                  background: "#ffffff",
                  position: "absolute",
                  left: "3px",
                  transform: isActive ? "translateX(22px)" : "translateX(0)",
                  transition: "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.3)"
                }}
              />
            </button>
            <span style={{ fontSize: "13px", fontWeight: 600, color: isActive ? "var(--success, #10b981)" : "var(--text-muted)" }}>
              {isActive ? "Hiển thị" : "Ẩn"}
            </span>
          </div>
        );
      },
    },
  ];

  const filteredBanners = keyword.trim()
    ? banners.filter(
        (b) =>
          (b.title && b.title.toLowerCase().includes(keyword.toLowerCase())) ||
          (b.buttonText && b.buttonText.toLowerCase().includes(keyword.toLowerCase())) ||
          (b.buttonLink && b.buttonLink.toLowerCase().includes(keyword.toLowerCase()))
      )
    : banners;

  const paginatedBanners = filteredBanners.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/banners/edit/${row.id}`} title="Sửa">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        Sửa
      </Link>
      <button className="action-btn delete" onClick={() => openDeleteModal(row.id)} title="Xóa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/></svg>
          </div>
          <div>
            <h2>Quản lý Banner</h2>
            <p>Cấu hình các banner trình chiếu ở đầu trang chủ (Hero Section Carousel)</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/banners/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm Banner mới
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm theo tiêu đề banner..." value={keyword} onChange={handleSearchChange} />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${filteredBanners.length} banner`}
        </div>
      </div>

      <DataTable columns={columns} data={paginatedBanners} loading={loading} actions={renderActions} emptyMessage="Chưa cấu hình banner nào. Hãy thêm banner đầu tiên của bạn." />

      {!loading && filteredBanners.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredBanners.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa Banner" message="Bạn có chắc chắn muốn xóa banner này không? Thao tác này không thể hoàn tác." confirmText="Xóa banner" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default BannerList;
