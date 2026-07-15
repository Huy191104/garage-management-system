import { useState } from "react";
import { useToast } from "../../../shared/components/common/Toast";

function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.message.trim()) {
      showToast("Lỗi", "Vui lòng điền đầy đủ họ tên, số điện thoại và nội dung.", "error");
      return;
    }
    setSubmitting(true);
    // Simulate send
    await new Promise((r) => setTimeout(r, 1200));
    showToast("Thành công", "Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong vòng 24 giờ.", "success");
    setForm({ name: "", phone: "", email: "", subject: "", message: "" });
    setSubmitting(false);
  };

  const contactInfo = [
    {
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 12 19.79 19.79 0 0 1 1 3.41 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91A16 16 0 0 0 14 15.91l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
      ),
      label: "Hotline",
      value: "1900 1234",
      sub: "Thứ 2 – Thứ 7: 7:30 – 18:00",
      href: "tel:19001234",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
          <polyline points="22,6 12,13 2,6"/>
        </svg>
      ),
      label: "Email",
      value: "support@gmsgarage.vn",
      sub: "Phản hồi trong 24 giờ làm việc",
      href: "mailto:support@gmsgarage.vn",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>
      ),
      label: "Địa chỉ",
      value: "123 Đường Nguyễn Văn Linh, Q.7, TP.HCM",
      sub: "Mở cửa: 7:30 – 18:00 hàng ngày",
      href: "https://maps.google.com",
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
      label: "Giờ làm việc",
      value: "Thứ 2 – Thứ 7: 7:30 – 18:00",
      sub: "Chủ nhật: 8:00 – 12:00",
      href: null,
    },
  ];

  const faqs = [
    {
      q: "Tôi cần đặt lịch trước khi đến không?",
      a: "Bạn không bắt buộc phải đặt lịch, tuy nhiên đặt lịch trước giúp chúng tôi chuẩn bị tốt hơn và giảm thời gian chờ đợi của bạn.",
    },
    {
      q: "GMS hỗ trợ những hãng xe nào?",
      a: "Chúng tôi hỗ trợ hầu hết các hãng xe phổ biến tại Việt Nam: Toyota, Honda, Mazda, Ford, Hyundai, KIA, VinFast và nhiều hãng khác.",
    },
    {
      q: "Thời gian sửa chữa mất bao lâu?",
      a: "Thời gian sửa chữa phụ thuộc vào mức độ hư hỏng. Thay dầu & kiểm tra định kỳ thường mất 30–60 phút. Sửa chữa phức tạp hơn sẽ được tư vấn cụ thể.",
    },
    {
      q: "GMS có cung cấp phụ tùng chính hãng không?",
      a: "Có. GMS cam kết sử dụng 100% phụ tùng chính hãng hoặc phụ tùng có chứng nhận chất lượng, kèm theo hóa đơn minh bạch.",
    },
  ];

  return (
    <div className="contact-portal-page">
      {/* Hero Banner */}
      <div className="contact-hero-banner">
        <div className="contact-hero-bg-dots" />
        <div className="contact-hero-content">
          <div className="contact-hero-badge">
            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 12 19.79 19.79 0 0 1 1 3.41 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91A16 16 0 0 0 14 15.91l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
            Liên hệ với chúng tôi
          </div>
          <h1>Chúng tôi luôn sẵn sàng<br /><span className="hero-highlight">hỗ trợ bạn</span></h1>
          <p>Đội ngũ chuyên viên GMS sẵn sàng tư vấn, giải đáp mọi thắc mắc về xe và dịch vụ của bạn mọi lúc.</p>
        </div>
      </div>

      <div className="contact-main-wrapper">
        {/* Contact Info Cards */}
        <section className="contact-info-section">
          <div className="contact-info-grid">
            {contactInfo.map((item, i) => (
              <div key={i} className="contact-info-card">
                <div className="contact-info-icon">{item.icon}</div>
                <div className="contact-info-body">
                  <div className="contact-info-label">{item.label}</div>
                  {item.href ? (
                    <a href={item.href} className="contact-info-value" target={item.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                      {item.value}
                    </a>
                  ) : (
                    <div className="contact-info-value">{item.value}</div>
                  )}
                  <div className="contact-info-sub">{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Two Column: Form + Map */}
        <section className="contact-body-grid">
          {/* Form */}
          <div className="contact-form-card">
            <div className="contact-form-header">
              <h2>Gửi tin nhắn cho chúng tôi</h2>
              <p>Điền thông tin bên dưới, chúng tôi sẽ liên hệ lại sớm nhất có thể.</p>
            </div>

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-name">Họ và tên *</label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Nguyễn Văn A"
                    required
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-phone">Số điện thoại *</label>
                  <input
                    id="contact-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="0912 345 678"
                    required
                  />
                </div>
              </div>

              <div className="contact-form-row">
                <div className="contact-field">
                  <label htmlFor="contact-email">Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="contact-field">
                  <label htmlFor="contact-subject">Chủ đề</label>
                  <select id="contact-subject" name="subject" value={form.subject} onChange={handleChange}>
                    <option value="">-- Chọn chủ đề --</option>
                    <option value="booking">Đặt lịch sửa chữa</option>
                    <option value="repair">Hỏi về tiến độ sửa chữa</option>
                    <option value="invoice">Hóa đơn & Thanh toán</option>
                    <option value="warranty">Bảo hành & Phụ tùng</option>
                    <option value="feedback">Phản hồi dịch vụ</option>
                    <option value="other">Khác</option>
                  </select>
                </div>
              </div>

              <div className="contact-field contact-field-full">
                <label htmlFor="contact-message">Nội dung *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Mô tả vấn đề hoặc câu hỏi của bạn..."
                  rows={5}
                  required
                />
              </div>

              <button type="submit" className="btn-contact-submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="contact-spinner" />
                    Đang gửi...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                      <line x1="22" y1="2" x2="11" y2="13"/>
                      <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                    </svg>
                    Gửi tin nhắn
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Sidebar: Map + Socials */}
          <div className="contact-sidebar">
            {/* Map Embed */}
            <div className="contact-map-card">
              <div className="contact-map-header">
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                Vị trí GMS Garage
              </div>
              <div className="contact-map-embed">
                <iframe
                  title="GMS Garage Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3920.025574984854!2d106.69781447474695!3d10.729932889407944!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f9c23d03c19%3A0x55ef9e62e67e2038!2zMTIzIE5ndXnhu4VuIFbEg24gTGluaCwgVMOibiBQaOO6oywgUXXhuq1uIDcsIFRow6BuaCBwaOG7kSBI4buTIENow60gTWluaCwgVmnhu4d0IE5hbQ!5e0!3m2!1svi!2s!4v1705123456789!5m2!1svi!2s"
                  width="100%"
                  height="220"
                  style={{ border: 0, borderRadius: "10px" }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <a
                href="https://maps.google.com"
                target="_blank"
                rel="noreferrer"
                className="btn-open-map"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                Mở trên Google Maps
              </a>
            </div>

            {/* Social Links */}
            <div className="contact-social-card">
              <div className="contact-social-title">Kết nối với chúng tôi</div>
              <div className="contact-social-list">
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="contact-social-btn fb">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                  Facebook
                </a>
                <a href="https://zalo.me" target="_blank" rel="noreferrer" className="contact-social-btn zalo">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="2" y="2" width="20" height="20" rx="4"/><path fill="white" d="M7 8.5h2v7H7zm4 0h2l2.5 4V8.5H17v7h-2l-2.5-4v4H14z"/></svg>
                  Zalo
                </a>
                <a href="tel:19001234" className="contact-social-btn phone">
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 12 19.79 19.79 0 0 1 1 3.41 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91A16 16 0 0 0 14 15.91l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  Gọi ngay
                </a>
              </div>
            </div>

            {/* Working Hours */}
            <div className="contact-hours-card">
              <div className="contact-hours-title">
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                Giờ làm việc
              </div>
              <div className="contact-hours-list">
                {[
                  { day: "Thứ 2 – Thứ 6", time: "07:30 – 18:00", active: true },
                  { day: "Thứ 7", time: "07:30 – 17:00", active: true },
                  { day: "Chủ nhật", time: "08:00 – 12:00", active: false },
                ].map((row, i) => (
                  <div key={i} className="contact-hours-row">
                    <span className="hours-day">{row.day}</span>
                    <span className={`hours-time ${row.active ? "active" : "closed"}`}>{row.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="contact-faq-section">
          <div className="contact-faq-header">
            <h2>Câu hỏi thường gặp</h2>
            <p>Các thắc mắc phổ biến từ khách hàng của chúng tôi</p>
          </div>
          <div className="contact-faq-grid">
            {faqs.map((faq, i) => (
              <div key={i} className="contact-faq-card">
                <div className="faq-icon">
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <div>
                  <div className="faq-q">{faq.q}</div>
                  <div className="faq-a">{faq.a}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .contact-portal-page {
          background: #0b0d10;
          min-height: 100vh;
          font-family: 'Inter', sans-serif;
          color: #ffffff;
          padding-bottom: 80px;
        }

        /* ─── Hero Banner ─── */
        .contact-hero-banner {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #0d1117 0%, #0b0d10 60%, #10141e 100%);
          border-bottom: 1px solid rgba(255,255,255,0.05);
          padding: 72px 24px 60px;
          text-align: center;
        }
        .contact-hero-bg-dots {
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(255,140,58,0.07) 1px, transparent 1px);
          background-size: 28px 28px;
          pointer-events: none;
        }
        .contact-hero-content {
          position: relative;
          z-index: 1;
          max-width: 660px;
          margin: 0 auto;
        }
        .contact-hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(255,140,58,0.1);
          border: 1px solid rgba(255,140,58,0.2);
          color: #ff8c3a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.5px;
          padding: 6px 14px;
          border-radius: 9999px;
          margin-bottom: 22px;
          text-transform: uppercase;
        }
        .contact-hero-content h1 {
          font-size: 42px;
          font-weight: 900;
          line-height: 1.2;
          letter-spacing: -1px;
          color: #ffffff;
          margin: 0 0 16px;
        }
        .hero-highlight {
          background: linear-gradient(135deg, #ff8c3a, #ff5500);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .contact-hero-content p {
          font-size: 15px;
          color: #8c96a3;
          line-height: 1.7;
          margin: 0;
        }

        /* ─── Main Wrapper ─── */
        .contact-main-wrapper {
          max-width: 1160px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* ─── Info Cards ─── */
        .contact-info-section {
          margin-top: 40px;
          margin-bottom: 48px;
        }
        .contact-info-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 1024px) {
          .contact-info-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 576px) {
          .contact-info-grid { grid-template-columns: 1fr; }
          .contact-hero-content h1 { font-size: 28px; }
        }
        .contact-info-card {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 22px 20px;
          display: flex;
          gap: 14px;
          align-items: flex-start;
          transition: all 0.2s ease;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        }
        .contact-info-card:hover {
          border-color: rgba(255,140,58,0.2);
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(0,0,0,0.4);
        }
        .contact-info-icon {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: rgba(255,140,58,0.1);
          border: 1px solid rgba(255,140,58,0.2);
          color: #ff8c3a;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .contact-info-body {
          flex: 1;
          min-width: 0;
        }
        .contact-info-label {
          font-size: 11px;
          font-weight: 700;
          color: #4b5563;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 5px;
        }
        .contact-info-value {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
          text-decoration: none;
          display: block;
          margin-bottom: 4px;
          transition: color 0.2s;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        a.contact-info-value:hover { color: #ff8c3a; }
        .contact-info-sub {
          font-size: 11.5px;
          color: #6b7280;
        }

        /* ─── Body Grid ─── */
        .contact-body-grid {
          display: grid;
          grid-template-columns: 1fr 360px;
          gap: 28px;
          margin-bottom: 56px;
        }
        @media (max-width: 992px) {
          .contact-body-grid {
            grid-template-columns: 1fr;
          }
        }

        /* ─── Form Card ─── */
        .contact-form-card {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          padding: 36px 40px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }
        @media (max-width: 576px) {
          .contact-form-card { padding: 24px 20px; }
        }
        .contact-form-header {
          margin-bottom: 28px;
        }
        .contact-form-header h2 {
          font-size: 20px;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 8px;
        }
        .contact-form-header p {
          font-size: 13.5px;
          color: #8c96a3;
          margin: 0;
        }
        .contact-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .contact-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
        }
        @media (max-width: 576px) {
          .contact-form-row { grid-template-columns: 1fr; }
        }
        .contact-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .contact-field-full {
          grid-column: 1 / -1;
        }
        .contact-field label {
          font-size: 12.5px;
          font-weight: 600;
          color: #94a3b8;
          letter-spacing: 0.2px;
        }
        .contact-field input,
        .contact-field select,
        .contact-field textarea {
          padding: 11px 14px;
          border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          background: rgba(255,255,255,0.04);
          color: #ffffff;
          transition: all 0.2s ease;
          resize: vertical;
        }
        .contact-field input::placeholder,
        .contact-field textarea::placeholder {
          color: #374151;
        }
        .contact-field select option {
          background: #1e2536;
          color: #ffffff;
        }
        .contact-field input:focus,
        .contact-field select:focus,
        .contact-field textarea:focus {
          border-color: #ff8c3a;
          background: rgba(255,140,58,0.05);
          box-shadow: 0 0 0 3px rgba(255,85,0,0.1);
        }
        .btn-contact-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%);
          color: #fff;
          border: none;
          padding: 14px 32px;
          font-size: 15px;
          font-weight: 700;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 6px 20px rgba(255,85,0,0.25);
          align-self: flex-start;
        }
        .btn-contact-submit:hover:not(:disabled) {
          box-shadow: 0 8px 28px rgba(255,85,0,0.4);
          transform: translateY(-1px);
        }
        .btn-contact-submit:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }
        .contact-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.75s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ─── Sidebar ─── */
        .contact-sidebar {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .contact-map-card,
        .contact-social-card,
        .contact-hours-card {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 6px 24px rgba(0,0,0,0.3);
        }
        .contact-map-header {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 16px 18px 12px;
          font-size: 12px;
          font-weight: 700;
          color: #ff8c3a;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .contact-map-embed {
          padding: 12px 12px 0;
        }
        .contact-map-embed iframe {
          display: block;
          filter: grayscale(20%) invert(90%) hue-rotate(180deg);
          opacity: 0.85;
        }
        .btn-open-map {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin: 12px;
          padding: 9px 0;
          background: rgba(255,140,58,0.08);
          border: 1px solid rgba(255,140,58,0.2);
          border-radius: 8px;
          color: #ff8c3a;
          font-size: 12.5px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .btn-open-map:hover {
          background: rgba(255,140,58,0.15);
          border-color: #ff8c3a;
        }

        /* Socials */
        .contact-social-card {
          padding: 18px;
        }
        .contact-social-title {
          font-size: 12px;
          font-weight: 700;
          color: #4b5563;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 14px;
        }
        .contact-social-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .contact-social-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 11px 14px;
          border-radius: 10px;
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .contact-social-btn.fb {
          background: rgba(24,119,242,0.1);
          border: 1px solid rgba(24,119,242,0.2);
          color: #60a5fa;
        }
        .contact-social-btn.fb:hover {
          background: rgba(24,119,242,0.18);
          border-color: #60a5fa;
        }
        .contact-social-btn.zalo {
          background: rgba(0,104,255,0.1);
          border: 1px solid rgba(0,104,255,0.2);
          color: #818cf8;
        }
        .contact-social-btn.zalo:hover {
          background: rgba(0,104,255,0.18);
          border-color: #818cf8;
        }
        .contact-social-btn.phone {
          background: rgba(255,140,58,0.1);
          border: 1px solid rgba(255,140,58,0.2);
          color: #ff8c3a;
        }
        .contact-social-btn.phone:hover {
          background: rgba(255,140,58,0.18);
          border-color: #ff8c3a;
        }

        /* Hours */
        .contact-hours-card {
          padding: 18px;
        }
        .contact-hours-title {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 12px;
          font-weight: 700;
          color: #4b5563;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          margin-bottom: 14px;
        }
        .contact-hours-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .contact-hours-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 13px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .contact-hours-row:last-child {
          padding-bottom: 0;
          border-bottom: none;
        }
        .hours-day { color: #94a3b8; font-weight: 500; }
        .hours-time.active { color: #4ade80; font-weight: 700; }
        .hours-time.closed { color: #f59e0b; font-weight: 700; }

        /* ─── FAQ ─── */
        .contact-faq-section {
          margin-top: 8px;
        }
        .contact-faq-header {
          text-align: center;
          margin-bottom: 32px;
        }
        .contact-faq-header h2 {
          font-size: 26px;
          font-weight: 900;
          color: #ffffff;
          margin: 0 0 10px;
        }
        .contact-faq-header p {
          font-size: 14px;
          color: #8c96a3;
          margin: 0;
        }
        .contact-faq-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }
        @media (max-width: 768px) {
          .contact-faq-grid { grid-template-columns: 1fr; }
        }
        .contact-faq-card {
          background: #131722;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 22px 24px;
          display: flex;
          gap: 16px;
          align-items: flex-start;
          transition: all 0.2s ease;
        }
        .contact-faq-card:hover {
          border-color: rgba(255,140,58,0.15);
          transform: translateY(-1px);
        }
        .faq-icon {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: rgba(255,140,58,0.1);
          border: 1px solid rgba(255,140,58,0.15);
          color: #ff8c3a;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .faq-q {
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 8px;
          line-height: 1.4;
        }
        .faq-a {
          font-size: 13.5px;
          color: #8c96a3;
          line-height: 1.7;
        }
      `}</style>
    </div>
  );
}

export default Contact;
