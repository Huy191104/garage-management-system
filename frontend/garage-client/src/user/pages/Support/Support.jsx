import { useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { useState } from "react";

function Support() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeTab = searchParams.get("tab") || "faq";

  const handleTabChange = (tabName) => {
    setSearchParams({ tab: tabName });
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab]);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState({});
  const toggleFaq = (index) => {
    setOpenFaq(prev => ({ ...prev, [index]: !prev[index] }));
  };

  const faqs = [
    {
      q: "Làm thế nào để tôi đặt lịch bảo dưỡng trực tuyến?",
      a: "Bạn chỉ cần nhấp vào nút 'Đặt lịch' ở thanh menu trên cùng, chọn các dịch vụ cần thiết, nhập biển số và thông tin xe, sau đó chọn ngày giờ mong muốn. Hệ thống sẽ tự động gửi thông báo xác nhận và mã lịch hẹn cho bạn qua tin nhắn hoặc email."
    },
    {
      q: "GMS có hỗ trợ cứu hộ xe tận nơi không?",
      a: "Có, GMS cung cấp dịch vụ cứu hộ 24/7 đối với các trường hợp xe gặp sự cố trên đường hoặc không thể khởi động tại nhà. Vui lòng gọi ngay hotline cứu hộ khẩn cấp: 1900 1234 để được kỹ thuật viên hỗ trợ nhanh nhất."
    },
    {
      q: "Tôi có thể thanh toán hóa đơn bằng những hình thức nào?",
      a: "GMS hỗ trợ đa dạng phương thức thanh toán bao gồm: Tiền mặt, chuyển khoản ngân hàng trực tiếp tại quầy hoặc thanh toán trực tuyến qua cổng VNPAY (hỗ trợ thẻ ATM nội địa, thẻ quốc tế Visa/MasterCard và quét mã QR của các ứng dụng ngân hàng)."
    },
    {
      q: "Thời gian bảo hành đối với các linh kiện thay thế là bao lâu?",
      a: "Tùy thuộc vào loại phụ tùng và hạng mục sửa chữa, thời gian bảo hành tối thiểu là 3 tháng và tối đa lên tới 12 tháng hoặc 20,000 km đối với phụ tùng động cơ lớn. Chi tiết thời hạn được in rõ trên hóa đơn và phiếu bảo hành đi kèm."
    },
    {
      q: "Tôi có được xem quá trình kỹ thuật viên làm việc không?",
      a: "GMS có phòng chờ khách hàng kính suốt hướng ra khu vực xưởng sửa chữa, bạn có thể thoải mái ngồi uống nước, thư giãn và theo dõi trực tiếp mọi thao tác sửa xe của kỹ thuật viên qua lớp kính bảo vệ hoặc qua màn hình camera giám sát."
    }
  ];

  return (
    <div className="support-page-wrapper">
      {/* Header Banner */}
      <div className="support-hero">
        <div className="hero-dots" />
        <div className="hero-content">
          <span className="hero-tag">Trung tâm trợ giúp GMS</span>
          <h1>Chúng tôi có thể<br /><span className="highlight-orange">giúp gì cho bạn?</span></h1>
          <p>Tìm kiếm câu trả lời nhanh chóng cho các thắc mắc về chính sách bảo hành, dịch vụ và đặt lịch sửa xe.</p>
        </div>
      </div>

      <div className="support-container">
        {/* Main Content Layout */}
        <div className="support-layout">
          {/* Sidebar Navigation */}
          <aside className="support-sidebar">
            <button 
              className={`sidebar-tab-btn ${activeTab === "faq" ? "active" : ""}`}
              onClick={() => handleTabChange("faq")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
              Câu hỏi thường gặp
            </button>
            <button 
              className={`sidebar-tab-btn ${activeTab === "warranty" ? "active" : ""}`}
              onClick={() => handleTabChange("warranty")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              Chính sách bảo hành
            </button>
            <button 
              className={`sidebar-tab-btn ${activeTab === "terms" ? "active" : ""}`}
              onClick={() => handleTabChange("terms")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                <polyline points="10 9 9 9 8 9"/>
              </svg>
              Quy định sử dụng
            </button>
            <button 
              className={`sidebar-tab-btn ${activeTab === "booking-guide" ? "active" : ""}`}
              onClick={() => handleTabChange("booking-guide")}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              Hướng dẫn đặt lịch
            </button>
          </aside>

          {/* Details Content Box */}
          <main className="support-content-card">
            
            {/* Tab 1: FAQ */}
            {activeTab === "faq" && (
              <div className="tab-pane animate-fade-in">
                <h2>Câu hỏi thường gặp (FAQ)</h2>
                <p className="tab-subtitle">Giải đáp nhanh các vấn đề được nhiều khách hàng quan tâm tại GMS.</p>
                <div className="faq-accordion-group">
                  {faqs.map((faq, i) => {
                    const isOpen = !!openFaq[i];
                    return (
                      <div key={i} className={`faq-accordion-item ${isOpen ? "open" : ""}`}>
                        <button className="faq-accordion-trigger" onClick={() => toggleFaq(i)}>
                          <span className="faq-q-text">{faq.q}</span>
                          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" className="accordion-chevron">
                            <polyline points="6 9 12 15 18 9"/>
                          </svg>
                        </button>
                        <div className="faq-accordion-content">
                          <p>{faq.a}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 2: Warranty Policy */}
            {activeTab === "warranty" && (
              <div className="tab-pane animate-fade-in">
                <h2>Chính sách bảo hành GMS</h2>
                <p className="tab-subtitle">Cam kết bảo hành lâu dài, thủ tục đơn giản để bảo vệ quyền lợi tối đa của khách hàng.</p>
                
                <div className="warranty-grid">
                  <div className="warranty-card">
                    <div className="w-card-header">
                      <span className="w-number">01</span>
                      <h4>Thời hạn bảo hành</h4>
                    </div>
                    <ul className="w-list">
                      <li><strong>Bảo dưỡng định kỳ:</strong> Bảo hành kỹ thuật trong vòng 30 ngày hoặc 1,000 km đầu tiên.</li>
                      <li><strong>Phụ tùng thay thế:</strong> Bảo hành chính hãng từ 3 - 12 tháng tùy danh mục sản phẩm của nhà cung cấp.</li>
                      <li><strong>Sửa chữa động cơ/hộp số:</strong> Bảo hành toàn diện 6 tháng hoặc 10,000 km.</li>
                    </ul>
                  </div>

                  <div className="warranty-card">
                    <div className="w-card-header">
                      <span className="w-number">02</span>
                      <h4>Điều kiện bảo hành</h4>
                    </div>
                    <ul className="w-list">
                      <li>Phụ tùng còn trong thời hạn bảo hành ghi nhận trên hệ thống và hóa đơn sửa chữa.</li>
                      <li>Lỗi hỏng hóc được xác định do chất lượng phụ tùng hoặc lỗi kỹ thuật trong quá trình lắp đặt tại GMS.</li>
                      <li>Thiết bị không bị tác động tự ý tháo dỡ, sửa chữa ở nơi khác hoặc do tai nạn khách quan.</li>
                    </ul>
                  </div>
                </div>

                <div className="warranty-alert-box">
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2.5" fill="none">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
                  </svg>
                  <div>
                    <strong>Lưu ý:</strong> Khi gặp sự cố kỹ thuật đối với xe vừa sửa chữa tại GMS, quý khách vui lòng liên hệ ngay hotline 1900 1234 để chúng tôi lập hồ sơ bảo hành ưu tiên mà không cần xếp hàng.
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Terms of Use */}
            {activeTab === "terms" && (
              <div className="tab-pane animate-fade-in">
                <h2>Quy định sử dụng & Dịch vụ</h2>
                <p className="tab-subtitle">Các điều khoản ràng buộc và quy trình làm việc chuẩn mực giữa GMS và quý khách hàng.</p>
                
                <div className="terms-body">
                  <section className="terms-section">
                    <h3>1. Cam kết chất lượng dịch vụ</h3>
                    <p>GMS cam kết cung cấp phụ tùng và vật tư sửa chữa đúng nguồn gốc, chất lượng như mô tả trong báo giá được khách hàng phê duyệt. Mọi quy trình thực hiện đều tuân thủ nghiêm ngặt theo tiêu chuẩn của nhà sản xuất xe.</p>
                  </section>

                  <section className="terms-section">
                    <h3>2. Quy trình bàn giao xe</h3>
                    <p>Khách hàng có trách nhiệm đồng kiểm tra tình trạng ngoại quan xe và ký biên bản tiếp nhận xe cùng kỹ thuật viên trước khi bàn giao xe sửa chữa. Khi hoàn thành, quý khách vui lòng kiểm tra xe kỹ lượng cùng cố vấn dịch vụ trước khi nhận xe ra khỏi garage.</p>
                  </section>

                  <section className="terms-section">
                    <h3>3. Chính sách bảo mật thông tin</h3>
                    <p>Mọi thông tin cá nhân của quý khách, thông tin liên lạc, lịch sử xe và hóa đơn sửa chữa đều được lưu trữ bảo mật trên hệ thống máy chủ của GMS và cam kết không chia sẻ cho bên thứ ba vì bất kỳ mục đích nào ngoài việc chăm sóc khách hàng định kỳ của garage.</p>
                  </section>
                </div>
              </div>
            )}

            {/* Tab 4: Booking Guide */}
            {activeTab === "booking-guide" && (
              <div className="tab-pane animate-fade-in">
                <h2>Hướng dẫn đặt lịch bảo dưỡng</h2>
                <p className="tab-subtitle">3 bước đơn giản giúp bạn đặt lịch sửa chữa nhanh chóng chỉ trong 1 phút.</p>
                
                <div className="steps-flow">
                  <div className="step-flow-item">
                    <div className="step-number-bubble">1</div>
                    <div className="step-flow-text">
                      <h4>Chọn dịch vụ & Hãng xe</h4>
                      <p>Truy cập mục Đặt lịch, tích chọn các dịch vụ xe của bạn đang cần bảo dưỡng/sửa chữa và lựa chọn dòng xe phù hợp.</p>
                    </div>
                  </div>

                  <div className="step-flow-item">
                    <div className="step-number-bubble">2</div>
                    <div className="step-flow-text">
                      <h4>Chọn mốc thời gian</h4>
                      <p>Lựa chọn ngày giờ mong muốn mang xe đến garage. Điền đầy đủ thông tin số điện thoại liên hệ để nhận mã xác nhận.</p>
                    </div>
                  </div>

                  <div className="step-flow-item">
                    <div className="step-number-bubble">3</div>
                    <div className="step-flow-text">
                      <h4>Đến Garage & Phục vụ</h4>
                      <p>Mang xe đến đúng lịch hẹn, thông báo mã lịch đặt cho lễ tân để được tiếp nhận sửa chữa ngay lập tức mà không phải xếp hàng chờ.</p>
                    </div>
                  </div>
                </div>

                <div className="booking-cta-section">
                  <p>Bạn đã sẵn sàng mang chiếc xe của mình đến bảo dưỡng?</p>
                  <Link to="/booking" className="btn-go-to-booking">
                    Đặt lịch ngay bây giờ
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </Link>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>

      <style>{`
        .support-page-wrapper {
          background: #0b0d10;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
          color: #ffffff;
          padding-bottom: 80px;
        }

        /* ─── Hero section ─── */
        .support-hero {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0d1117 0%, #0b0d10 60%, #10141e 100%);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding: 72px 24px 60px;
          text-align: center;
        }
        .hero-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,140,58,0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
        }
        .hero-content {
          position: relative;
          z-index: 1;
          max-width: 660px;
          margin: 0 auto;
        }
        .hero-tag {
          display: inline-flex;
          align-items: center;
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
        .hero-content h1 {
          font-size: 40px;
          font-weight: 900;
          line-height: 1.2;
          letter-spacing: -1px;
          color: #ffffff;
          margin: 0 0 16px;
        }
        .highlight-orange {
          background: linear-gradient(135deg, #ff8c3a, #ff5500);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-content p {
          font-size: 14.5px;
          color: #8c96a3;
          line-height: 1.7;
          margin: 0;
        }

        /* ─── Main container ─── */
        .support-container {
          max-width: 1160px;
          margin: 40px auto 0;
          padding: 0 24px;
        }
        .support-layout {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 32px;
          align-items: start;
        }
        @media (max-width: 900px) {
          .support-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }

        /* ─── Sidebar ─── */
        .support-sidebar {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          box-shadow: 0 6px 20px rgba(0,0,0,0.2);
        }
        .sidebar-tab-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          background: transparent;
          border: none;
          color: #94a3b8;
          font-size: 14px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          border-radius: 10px;
          transition: all 0.2s ease;
        }
        .sidebar-tab-btn:hover {
          color: #fff;
          background: rgba(255,255,255,0.03);
        }
        .sidebar-tab-btn.active {
          background: rgba(255,106,26,0.1);
          color: #ff8c3a;
          border: 1px solid rgba(255,106,26,0.2);
        }

        /* ─── Content Card ─── */
        .support-content-card {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 40px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
          min-height: 480px;
        }
        @media (max-width: 576px) {
          .support-content-card { padding: 24px 20px; }
        }
        .tab-pane h2 {
          font-size: 24px;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 6px;
        }
        .tab-subtitle {
          font-size: 14px;
          color: #8c96a3;
          margin: 0 0 32px 0;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding-bottom: 16px;
        }

        /* ─── FAQ Accordion ─── */
        .faq-accordion-group {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .faq-accordion-item {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.04);
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.2s ease;
        }
        .faq-accordion-item:hover {
          border-color: rgba(255,140,58,0.15);
        }
        .faq-accordion-item.open {
          border-color: rgba(255,140,58,0.3);
          background: rgba(255,106,26,0.02);
        }
        .faq-accordion-trigger {
          width: 100%;
          padding: 18px 24px;
          background: transparent;
          border: none;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          text-align: left;
        }
        .faq-q-text {
          font-size: 15px;
          font-weight: 700;
          color: #ffffff;
        }
        .accordion-chevron {
          color: #64748b;
          transition: transform 0.25s ease;
        }
        .faq-accordion-item.open .accordion-chevron {
          transform: rotate(180deg);
          color: #ff8c3a;
        }
        .faq-accordion-content {
          max-height: 0;
          overflow: hidden;
          transition: max-height 0.3s ease-out, padding 0.3s ease;
          padding: 0 24px;
        }
        .faq-accordion-item.open .faq-accordion-content {
          max-height: 200px;
          padding: 0 24px 20px 24px;
        }
        .faq-accordion-content p {
          font-size: 14px;
          line-height: 1.6;
          color: #94a3b8;
          margin: 0;
        }

        /* ─── Warranty Section ─── */
        .warranty-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 28px;
        }
        @media (max-width: 768px) {
          .warranty-grid { grid-template-columns: 1fr; }
        }
        .warranty-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 12px;
          padding: 24px;
        }
        .w-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }
        .w-number {
          font-size: 24px;
          font-weight: 900;
          color: rgba(255,106,26,0.3);
        }
        .w-card-header h4 {
          font-size: 16px;
          font-weight: 800;
          color: #fff;
          margin: 0;
        }
        .w-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
          font-size: 13.5px;
          color: #94a3b8;
        }
        .w-list li {
          position: relative;
          padding-left: 14px;
          line-height: 1.5;
        }
        .w-list li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 7px;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ff8c3a;
        }
        .warranty-alert-box {
          background: rgba(255,140,58,0.06);
          border: 1px solid rgba(255,140,58,0.2);
          border-radius: 10px;
          padding: 16px 20px;
          display: flex;
          gap: 14px;
          color: #fbd38d;
          font-size: 13.5px;
          line-height: 1.5;
        }
        .warranty-alert-box svg {
          color: #ff8c3a;
          flex-shrink: 0;
          margin-top: 2px;
        }

        /* ─── Terms Section ─── */
        .terms-body {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .terms-section h3 {
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          margin: 0 0 10px;
        }
        .terms-section p {
          font-size: 14px;
          line-height: 1.65;
          color: #94a3b8;
          margin: 0;
        }

        /* ─── Guide Flow ─── */
        .steps-flow {
          display: flex;
          flex-direction: column;
          gap: 20px;
          margin-bottom: 36px;
        }
        .step-flow-item {
          display: flex;
          gap: 20px;
          align-items: flex-start;
        }
        .step-number-bubble {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255,106,26,0.1);
          border: 1.5px solid rgba(255,106,26,0.3);
          color: #ff8c3a;
          font-weight: 800;
          font-size: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .step-flow-text h4 {
          font-size: 15px;
          font-weight: 800;
          color: #fff;
          margin: 0 0 4px;
        }
        .step-flow-text p {
          font-size: 13.5px;
          line-height: 1.5;
          color: #8c96a3;
          margin: 0;
        }
        .booking-cta-section {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.05);
          border-radius: 12px;
          padding: 24px;
          text-align: center;
        }
        .booking-cta-section p {
          font-size: 14.5px;
          font-weight: 600;
          color: #fff;
          margin: 0 0 16px;
        }
        .btn-go-to-booking {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          font-size: 14.5px;
          font-weight: 700;
          padding: 12px 28px;
          border-radius: 10px;
          text-decoration: none;
          transition: all 0.2s ease;
          box-shadow: 0 6px 15px rgba(255,85,0,0.25);
        }
        .btn-go-to-booking:hover {
          box-shadow: 0 8px 24px rgba(255,85,0,0.4);
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
}

export default Support;
