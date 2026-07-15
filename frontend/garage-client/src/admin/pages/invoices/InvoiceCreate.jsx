import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import invoiceService from "../../../shared/services/invoiceService";
import repairOrderService from "../../../shared/services/repairOrderService";
import promotionService from "../../../shared/services/promotionService";
import SelectInput from "../../../shared/components/common/SelectInput";
import { useToast } from "../../../shared/components/common/Toast";

function InvoiceCreate() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { showToast } = useToast();

  const [form, setForm] = useState({
    repairOrderId: "",
    paymentMethod: "CASH",
    status: "UNPAID",
    discountCode: "",
  });

  useEffect(() => {
    loadOrders();
    loadPromotions();
  }, []);

  const loadPromotions = async () => {
    try {
      const res = await promotionService.getActive();
      setPromotions(res.data.data || []);
    } catch (err) {
      console.error("Không thể tải danh sách khuyến mãi", err);
    }
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await repairOrderService.getAll();
      setOrders(res.data.data || []);
    } catch (err) {
      showToast("Lỗi", "Không thể tải danh sách phiếu sửa chữa.", "error");
    } finally {
      setLoading(false);
    }
  };

  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    }
  };

  const validate = () => {
    const tempErrors = {};
    if (!form.repairOrderId) tempErrors.repairOrderId = "Vui lòng chọn phiếu sửa chữa tham chiếu";
    if (!form.paymentMethod) tempErrors.paymentMethod = "Phương thức thanh toán là bắt buộc";
    if (!form.status) tempErrors.status = "Trạng thái thanh toán là bắt buộc";

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await invoiceService.create({
        ...form,
        repairOrderId: Number(form.repairOrderId),
      });
      showToast("Thành công", "Tạo hóa đơn thành công.", "success");
      navigate("/admin/invoices");
    } catch (err) {
      showToast("Lỗi", err.response?.data?.message || "Không thể tạo hóa đơn.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const getOrderStatusLabel = (status) => {
    switch (status) {
      case "PENDING": return "Chờ xử lý";
      case "PROCESSING": return "Đang sửa chữa";
      case "COMPLETED": return "Đã hoàn thành";
      case "CANCELLED": return "Đã hủy";
      default: return status;
    }
  };

  const orderOptions = orders.map((item) => ({
    value: item.id,
    label: `#${item.id} - ${item.licensePlate} (${getOrderStatusLabel(item.status)})`,
  }));

  const paymentOptions = [
    { value: "CASH", label: "Tiền mặt" },
    { value: "BANK", label: "Chuyển khoản" },
    { value: "VNPAY", label: "Cổng VNPAY" },
  ];

  const statusOptions = [
    { value: "UNPAID", label: "Chưa thanh toán" },
    { value: "PAID", label: "Đã thanh toán" },
  ];

  const promotionOptions = promotions.map((item) => ({
    value: item.code,
    label: `${item.title} (Mã: ${item.code} - Giảm ${Number(item.discountPercentage)}%)`,
  }));

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p style={{ color: "var(--text-muted)", fontSize: "14px", fontWeight: 500 }}>Đang tải danh sách phiếu sửa chữa...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="breadcrumb">
        <Link className="breadcrumb-link" to="/admin/invoices">Hóa đơn</Link>
        <span className="breadcrumb-sep">
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </span>
        <span className="breadcrumb-current">Hóa đơn mới</span>
      </div>

      <form onSubmit={submit}>
        <div className="form-card">
          <div className="form-card-header">
            <div className="form-card-header-icon">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <line x1="9" y1="15" x2="15" y2="15" />
              </svg>
            </div>
            <div>
              <div className="form-card-title">Tạo hóa đơn</div>
              <div className="form-card-subtitle">Tạo hóa đơn thanh toán mới dựa trên hồ sơ sửa chữa xe</div>
            </div>
          </div>

          <div className="form-card-body">
            <div className="form-grid-2" style={{ gap: "20px" }}>
              <SelectInput
                label="Phiếu sửa chữa tham chiếu"
                name="repairOrderId"
                value={form.repairOrderId}
                onChange={change}
                options={orderOptions}
                error={errors.repairOrderId}
                required
                placeholder="Chọn phiếu sửa chữa"
              />

              <SelectInput
                label="Phương thức thanh toán"
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={change}
                options={paymentOptions}
                error={errors.paymentMethod}
                required
                placeholder="Chọn phương thức"
              />

              <SelectInput
                label="Trạng thái thanh toán"
                name="status"
                value={form.status}
                onChange={change}
                options={statusOptions}
                error={errors.status}
                required
                placeholder="Chọn trạng thái"
              />

              <SelectInput
                label="Chương trình khuyến mãi (Áp dụng giảm giá)"
                name="discountCode"
                value={form.discountCode}
                onChange={change}
                options={promotionOptions}
                placeholder="Chọn chương trình khuyến mãi (Không bắt buộc)"
              />
            </div>
          </div>

          <div className="form-card-footer">
            <button type="button" className="btn-secondary" onClick={() => navigate("/admin/invoices")} disabled={submitting}>
              <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="19" y1="12" x2="5" y2="12"/>
                <polyline points="12 19 5 12 12 5"/>
              </svg>
              Hủy
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                  Đang lưu...
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  Lưu hóa đơn
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default InvoiceCreate;