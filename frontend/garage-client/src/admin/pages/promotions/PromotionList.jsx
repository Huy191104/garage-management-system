import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import promotionService from "../../../shared/services/promotionService";
import DataTable from "../../../shared/components/common/DataTable";
import ConfirmModal from "../../../shared/components/common/ConfirmModal";
import Pagination from "../../../shared/components/common/Pagination";
import { useToast } from "../../../shared/components/common/Toast";

function PromotionList() {
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const [deleteModal, setDeleteModal] = useState({ isOpen: false, id: null });
  const { showToast } = useToast();

  const loadPromotions = async () => {
    setLoading(true);
    try {
      const res = await promotionService.getAll();
      const data = res.data.data || [];
      setPromotions(data);
    } catch (err) {
      showToast("Thất bại", "Không thể tải danh sách khuyến mãi.", "error");
      setPromotions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPromotions();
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
      await promotionService.remove(deleteModal.id);
      showToast("Thành công", "Đã xóa khuyến mãi thành công.", "success");
      loadPromotions();
    } catch (err) {
      showToast("Thất bại", "Không thể xóa khuyến mãi.", "error");
    } finally {
      closeDeleteModal();
    }
  };

  const handleToggleStatus = async (row) => {
    try {
      const newStatus = row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await promotionService.update(row.id, {
        ...row,
        status: newStatus
      });
      showToast("Thành công", `Đã chuyển trạng thái khuyến mãi sang ${newStatus === "ACTIVE" ? "Kích hoạt" : "Tạm ngưng"}.`, "success");
      loadPromotions();
    } catch (err) {
      showToast("Thất bại", "Không thể cập nhật trạng thái khuyến mãi.", "error");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("vi-VN");
  };

  const columns = [
    {
      header: "#",
      field: "id",
      width: "60px",
      render: (row) => <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>{row.id}</span>,
    },
    {
      header: "Banner",
      field: "imageUrl",
      width: "120px",
      render: (row) => (
        <div style={{ width: "80px", height: "45px", borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--border)", background: "var(--bg-subtle)" }}>
          {row.imageUrl ? (
            <img src={row.imageUrl} alt={row.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "var(--text-muted)" }}>No Image</div>
          )}
        </div>
      ),
    },
    {
      header: "Tên chương trình",
      field: "title",
      render: (row) => (
        <div>
          <span className="row-primary-text" style={{ display: "block" }}>{row.title}</span>
          <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{row.description || "Không có mô tả chi tiết"}</span>
        </div>
      ),
    },
    {
      header: "% Giảm",
      field: "discountPercentage",
      width: "100px",
      render: (row) => (
        <span style={{ fontWeight: 700, color: "var(--primary)", background: "var(--primary-light)", padding: "4px 8px", borderRadius: "4px", fontSize: "13px" }}>
          -{Number(row.discountPercentage)}%
        </span>
      ),
    },
    {
      header: "Mã giảm giá",
      field: "code",
      width: "110px",
      render: (row) => (
        <span style={{ fontFamily: "monospace", fontWeight: 700, background: "var(--bg-subtle)", border: "1px solid var(--border)", padding: "3px 8px", borderRadius: "4px", fontSize: "12px", color: "var(--text-main)" }}>
          {row.code || "-"}
        </span>
      ),
    },
    {
      header: "Thời gian áp dụng",
      field: "startDate",
      render: (row) => (
        <span style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
          {formatDate(row.startDate)} - {formatDate(row.endDate)}
        </span>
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
              title={isActive ? "Đang kích hoạt - Click để tạm ngưng" : "Đang tạm ngưng - Click để kích hoạt"}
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
              {isActive ? "Kích hoạt" : "Tạm ngưng"}
            </span>
          </div>
        );
      },
    },
  ];

  const filteredPromotions = keyword.trim()
    ? promotions.filter(
        (p) =>
          (p.title && p.title.toLowerCase().includes(keyword.toLowerCase())) ||
          (p.description && p.description.toLowerCase().includes(keyword.toLowerCase()))
      )
    : promotions;

  const paginatedPromotions = filteredPromotions.slice(page * pageSize, (page + 1) * pageSize);

  const renderActions = (row) => (
    <>
      <Link className="action-btn edit" to={`/admin/promotions/edit/${row.id}`} title="Sửa">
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
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>
          </div>
          <div>
            <h2>Chương trình Khuyến mãi</h2>
            <p>Quản lý các chương trình ưu đãi, giảm giá dịch vụ sửa chữa cho khách hàng</p>
          </div>
        </div>
        <div className="page-header-actions">
          <Link className="btn-primary" to="/admin/promotions/create">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Thêm Khuyến mãi
          </Link>
        </div>
      </div>

      <div className="page-toolbar">
        <div className="search-bar" style={{ flex: 1, maxWidth: 460 }}>
          <div className="search-bar-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input className="search-bar-input" type="text" placeholder="Tìm kiếm chương trình ưu đãi..." value={keyword} onChange={handleSearchChange} />
        </div>
        <div style={{ marginLeft: "auto", fontSize: "13px", color: "var(--text-muted)", background: "var(--bg-subtle)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "8px 14px", fontWeight: 500 }}>
          {loading ? "Đang tải..." : `Tìm thấy ${filteredPromotions.length} chương trình`}
        </div>
      </div>

      <DataTable columns={columns} data={paginatedPromotions} loading={loading} actions={renderActions} emptyMessage="Chưa cấu hình chương trình khuyến mãi nào. Hãy thêm khuyến mãi đầu tiên của bạn." />

      {!loading && filteredPromotions.length > 0 && (
        <Pagination page={page} pageSize={pageSize} dataLength={filteredPromotions.length} onPageChange={setPage} />
      )}

      <ConfirmModal isOpen={deleteModal.isOpen} title="Xóa Khuyến mãi" message="Bạn có chắc chắn muốn xóa chương trình khuyến mãi này không? Thao tác này không thể hoàn tác." confirmText="Xóa khuyến mãi" onConfirm={handleDeleteConfirm} onCancel={closeDeleteModal} type="danger" />
    </div>
  );
}

export default PromotionList;
