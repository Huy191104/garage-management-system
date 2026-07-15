import { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import paymentService from "../../../shared/services/paymentService";
import { useToast } from "../../../shared/components/common/Toast";

function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState("Đang xác thực giao dịch...");
  const [details, setDetails] = useState(null);
  const verifiedRef = useRef(false);

  useEffect(() => {
    // Prevent duplicate execution in React 18/19 StrictMode
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    async function verify() {
      const params = {};
      searchParams.forEach((value, key) => {
        params[key] = value;
      });

      try {
        const res = await paymentService.verifyPayment(params);
        if (res.data && res.data.success) {
          setSuccess(true);
          setDetails(res.data.data);
          setMessage("Thanh toán hóa đơn thành công!");
          showToast("Thành công", "Giao dịch đã được ghi nhận thành công.", "success");
        } else {
          setSuccess(false);
          setMessage(res.data.message || "Xác thực giao dịch thất bại.");
          showToast("Thất bại", res.data.message || "Giao dịch không thành công.", "error");
        }
      } catch (err) {
        console.error(err);
        setSuccess(false);
        setMessage("Có lỗi kết nối xảy ra trong quá trình xác thực thanh toán.");
        showToast("Lỗi", "Không thể liên hệ với máy chủ xác thực.", "error");
      } finally {
        setLoading(false);
      }
    }

    verify();
  }, [searchParams]);

  if (loading) {
    return (
      <div className="payment-callback-page">
        <div className="status-container">
          <div className="spinner"></div>
          <h2>Đang xử lý giao dịch</h2>
          <p>Vui lòng không đóng trình duyệt hoặc tải lại trang lúc này.</p>
        </div>
        <style>{`
          .payment-callback-page {
            min-height: 100vh;
            background: #0b0d10;
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: 'Inter', sans-serif;
            color: #ffffff;
          }
          .status-container {
            background: #131722;
            border: 1px solid rgba(255,255,255,0.06);
            border-radius: 16px;
            padding: 50px 40px;
            text-align: center;
            max-width: 480px;
            width: 90%;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
          }
          .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid rgba(255, 85, 0, 0.1);
            border-top-color: #ff5500;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 24px auto;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          .status-container h2 {
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 8px;
          }
          .status-container p {
            color: #94a3b8;
            font-size: 14px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="payment-callback-page">
      <div className="status-container">
        {success ? (
          <div className="status-icon success-icon">
            <svg viewBox="0 0 24 24" width="44" height="44" stroke="currentColor" strokeWidth="2.5" fill="none">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        ) : (
          <div className="status-icon failure-icon">
            <svg viewBox="0 0 24 24" width="44" height="44" stroke="currentColor" strokeWidth="2.5" fill="none">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </div>
        )}

        <h2>{success ? "Thanh Toán Thành Công!" : "Thanh Toán Thất Bại"}</h2>
        <p className="message-desc">{message}</p>

        {success && details && (
          <div className="details-box">
            <div className="detail-row">
              <span>Mã hóa đơn:</span>
              <strong>#{details.invoiceId}</strong>
            </div>
            <div className="detail-row">
              <span>Trạng thái:</span>
              <span className="badge-paid">ĐÃ THANH TOÁN</span>
            </div>
            <div className="detail-row">
              <span>Kênh thanh toán:</span>
              <strong>VNPAY Online</strong>
            </div>
          </div>
        )}

        <div className="actions-row">
          {success ? (
            <>
              <button onClick={() => navigate("/profile?tab=repair")} className="btn-primary">
                Xem lịch sử sửa chữa
              </button>
              <button onClick={() => navigate("/home")} className="btn-secondary">
                Về trang chủ
              </button>
            </>
          ) : (
            <>
              <button onClick={() => navigate("/profile?tab=repair")} className="btn-primary" style={{ background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", boxShadow: "0 4px 15px rgba(239, 68, 68, 0.2)" }}>
                Quay lại hóa đơn
              </button>
              <button onClick={() => navigate("/home")} className="btn-secondary">
                Về trang chủ
              </button>
            </>
          )}
        </div>
      </div>

      <style>{`
        .payment-callback-page {
          min-height: 100vh;
          background: #0b0d10;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', sans-serif;
          color: #ffffff;
        }
        .status-container {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          padding: 50px 40px;
          text-align: center;
          max-width: 480px;
          width: 90%;
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }
        .status-icon {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px auto;
        }
        .success-icon {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          border: 2px solid rgba(16, 185, 129, 0.25);
        }
        .failure-icon {
          background: rgba(239, 68, 68, 0.1);
          color: #ef4444;
          border: 2px solid rgba(239, 68, 68, 0.25);
        }
        .status-container h2 {
          font-size: 24px;
          font-weight: 800;
          margin-bottom: 12px;
        }
        .message-desc {
          color: #94a3b8;
          font-size: 14px;
          line-height: 1.5;
          margin-bottom: 24px;
        }
        .details-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 16px 20px;
          margin-bottom: 30px;
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
        }
        .detail-row span {
          color: #94a3b8;
        }
        .detail-row strong {
          color: #ffffff;
        }
        .badge-paid {
          background: rgba(16, 185, 129, 0.1);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.2);
          font-size: 11px;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 4px;
        }
        .actions-row {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .btn-primary {
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #ffffff;
          border: none;
          padding: 12px;
          font-weight: 700;
          font-size: 14px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 15px rgba(255, 85, 0, 0.2);
        }
        .btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(255, 85, 0, 0.3);
        }
        .btn-secondary {
          background: transparent;
          color: #94a3b8;
          border: 1.5px solid rgba(255,255,255,0.15);
          padding: 12px;
          font-weight: 600;
          font-size: 14px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .btn-secondary:hover {
          color: #ff8c3a;
          border-color: #ff8c3a;
        }
      `}</style>
    </div>
  );
}

export default PaymentCallback;
