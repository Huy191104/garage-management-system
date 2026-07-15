package com.garage.management.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import com.garage.management.entity.RepairOrderServiceDetail;
import com.garage.management.entity.RepairOrderPart;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    private void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true);
            helper.setFrom("GMS Garage <" + fromEmail + ">");
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email to " + to + ": " + e.getMessage());
        }
    }

    public void sendBookingSuccessEmail(String toEmail, String customerName, Long appointmentId, LocalDateTime date, String serviceRequest) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;

        String formattedDate = date != null ? date.format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy")) : "N/A";
        String subject = "🔔 GMS Garage - Xác nhận đặt lịch hẹn thành công #" + appointmentId;

        String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05);\">"
                + "  <div style=\"background: linear-gradient(135deg, #ff8c3a 0%, #ff5500 100%); padding: 30px; text-align: center; color: white;\">"
                + "    <h1 style=\"margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 0.5px;\">GMS GARAGE</h1>"
                + "    <p style=\"margin: 5px 0 0 0; opacity: 0.9; font-size: 14px;\">Dịch vụ chăm sóc & sửa chữa ô tô chuyên nghiệp</p>"
                + "  </div>"
                + "  <div style=\"padding: 30px; background-color: #ffffff; color: #334155; line-height: 1.6;\">"
                + "    <h2 style=\"color: #0f172a; margin-top: 0; font-size: 18px;\">Xin chào " + customerName + ",</h2>"
                + "    <p>Cảm ơn bạn đã lựa chọn dịch vụ của GMS Garage. Yêu cầu đặt lịch hẹn sửa chữa/bảo dưỡng của bạn đã được tiếp nhận thành công vào hệ thống của chúng tôi.</p>"
                + "    <div style=\"background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 6px; padding: 20px; margin: 24px 0;\">"
                + "      <table style=\"width: 100%; border-collapse: collapse;\">"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600; width: 140px;\">Mã lịch hẹn:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">#" + appointmentId + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Thời gian hẹn:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">" + formattedDate + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Dịch vụ yêu cầu:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a;\">" + (serviceRequest != null ? serviceRequest : "Bảo dưỡng tổng quát") + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Trạng thái lịch:</td>"
                + "          <td style=\"padding: 6px 0;\"><span style=\"background-color: #fef3c7; color: #d97706; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700;\">ĐANG CHỜ DUYỆT</span></td>"
                + "        </tr>"
                + "      </table>"
                + "    </div>"
                + "    <p style=\"color: #64748b; font-size: 13px; font-style: italic;\">* Lưu ý: Vui lòng mang xe đến đúng thời gian đã đặt. Bộ phận kỹ thuật viên của chúng tôi sẽ chủ động liên hệ lại với bạn qua số điện thoại để xác nhận thông tin cụ thể.</p>"
                + "  </div>"
                + "  <div style=\"background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;\">"
                + "    <p style=\"margin: 0;\">© 2026 GMS Garage System. All rights reserved.</p>"
                + "    <p style=\"margin: 5px 0 0 0;\">Địa chỉ: Đường số 1, Khu đô thị mới, Hà Nội | Hotline: 1900 6868</p>"
                + "  </div>"
                + "</div>";

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    public void sendAppointmentStatusEmail(String toEmail, String customerName, Long appointmentId, LocalDateTime date, String status) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;

        String formattedDate = date != null ? date.format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy")) : "N/A";
        String statusLabel = "Đã được xác nhận";
        String statusColor = "#10b981"; // Green
        String statusBg = "#ecfdf5";
        String extraNote = "Vui lòng mang xe đến garage đúng thời gian để chúng tôi chuẩn bị đón tiếp chu đáo nhất.";
        
        if ("CANCELLED".equals(status)) {
            statusLabel = "Đã bị hủy";
            statusColor = "#ef4444"; // Red
            statusBg = "#fef2f2";
            extraNote = "Yêu cầu lịch hẹn của bạn đã bị hủy. Nếu đây là sự nhầm lẫn, vui lòng liên hệ hotline hoặc thực hiện đặt lịch lại.";
        }

        String subject = "🔔 GMS Garage - Trạng thái cập nhật lịch hẹn #" + appointmentId + ": " + statusLabel;

        String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;\">"
                + "  <div style=\"background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 30px; text-align: center; color: white;\">"
                + "    <h1 style=\"margin: 0; font-size: 24px; font-weight: 800;\">CẬP NHẬT LỊCH HẸN</h1>"
                + "    <p style=\"margin: 5px 0 0 0; opacity: 0.9; font-size: 14px;\">GMS Garage - Chăm sóc xe tận tâm</p>"
                + "  </div>"
                + "  <div style=\"padding: 30px; background-color: #ffffff; color: #334155; line-height: 1.6;\">"
                + "    <h2 style=\"color: #0f172a; margin-top: 0; font-size: 18px;\">Xin chào " + customerName + ",</h2>"
                + "    <p>Chúng tôi xin thông báo trạng thái cuộc hẹn của bạn tại GMS Garage đã được thay đổi cập nhật như sau:</p>"
                + "    <div style=\"background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 6px; padding: 20px; margin: 24px 0;\">"
                + "      <table style=\"width: 100%; border-collapse: collapse;\">"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600; width: 140px;\">Mã lịch hẹn:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">#" + appointmentId + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Thời gian hẹn:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">" + formattedDate + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Trạng thái mới:</td>"
                + "          <td style=\"padding: 6px 0;\"><span style=\"background-color: " + statusBg + "; color: " + statusColor + "; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700;\">" + statusLabel.toUpperCase() + "</span></td>"
                + "        </tr>"
              + "      </table>"
                + "    </div>"
                + "    <p style=\"color: #0f172a; font-weight: 600;\">" + extraNote + "</p>"
                + "  </div>"
                + "  <div style=\"background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;\">"
                + "    <p style=\"margin: 0;\">© 2026 GMS Garage System. All rights reserved.</p>"
                + "    <p style=\"margin: 5px 0 0 0;\">Địa chỉ: Đường số 1, Khu đô thị mới, Hà Nội | Hotline: 1900 6868</p>"
                + "  </div>"
                + "</div>";

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    public void sendInvoiceEmail(String toEmail, String customerName, Long invoiceId, BigDecimal amount, String vehicleInfo) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;

        String formattedAmount = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN"))
                .format(amount != null ? amount : BigDecimal.ZERO) + " ₫";
        String subject = "🧾 GMS Garage - Hóa đơn sửa chữa thanh toán thành công #" + invoiceId;

        String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;\">"
                + "  <div style=\"background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; color: white;\">"
                + "    <h1 style=\"margin: 0; font-size: 24px; font-weight: 800;\">THANH TOÁN THÀNH CÔNG</h1>"
                + "    <p style=\"margin: 5px 0 0 0; opacity: 0.9; font-size: 14px;\">Cảm ơn quý khách đã hoàn tất dịch vụ sửa chữa</p>"
                + "  </div>"
                + "  <div style=\"padding: 30px; background-color: #ffffff; color: #334155; line-height: 1.6;\">"
                + "    <h2 style=\"color: #0f172a; margin-top: 0; font-size: 18px;\">Xin chào " + customerName + ",</h2>"
                + "    <p>GMS Garage xin gửi thông tin xác nhận hóa đơn sửa chữa xe của quý khách đã được thanh toán trực tuyến thành công.</p>"
                + "    <div style=\"background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 6px; padding: 20px; margin: 24px 0;\">"
                + "      <table style=\"width: 100%; border-collapse: collapse;\">"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600; width: 140px;\">Mã hóa đơn:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">#" + invoiceId + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Thông tin xe:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a;\">" + (vehicleInfo != null ? vehicleInfo : "Đã đăng ký") + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Số tiền thanh toán:</td>"
                + "          <td style=\"padding: 6px 0; color: #10b981; font-weight: 800; font-size: 18px;\">" + formattedAmount + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Phương thức:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 600;\">VNPAY Online</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Trạng thái:</td>"
                + "          <td style=\"padding: 6px 0;\"><span style=\"background-color: #d1fae5; color: #065f46; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700;\">ĐÃ THANH TOÁN</span></td>"
                + "        </tr>"
                + "      </table>"
                + "    </div>"
                + "    <p>Chúc bạn lái xe an toàn! Hân hạnh được phục vụ bạn trong những lần tiếp theo.</p>"
                + "  </div>"
                + "  <div style=\"background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;\">"
                + "    <p style=\"margin: 0;\">© 2026 GMS Garage System. All rights reserved.</p>"
                + "    <p style=\"margin: 5px 0 0 0;\">Địa chỉ: Đường số 1, Khu đô thị mới, Hà Nội | Hotline: 1900 6868</p>"
                + "  </div>"
                + "</div>";

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    public void sendRepairOrderCreatedEmail(
            String toEmail,
            String customerName,
            Long orderId,
            LocalDateTime createdDate,
            LocalDateTime expectedDate,
            String vehicleInfo,
            List<RepairOrderServiceDetail> services,
            List<RepairOrderPart> parts) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;

        String formattedCreatedDate = createdDate != null ? createdDate.format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy")) : "N/A";
        String formattedExpectedDate = expectedDate != null ? expectedDate.format(DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy")) : "N/A";

        String subject = "🔧 GMS Garage - Thông báo tiếp nhận sửa chữa xe #" + orderId;

        StringBuilder itemsHtml = new StringBuilder();
        BigDecimal totalAmount = BigDecimal.ZERO;

        if (services != null && !services.isEmpty()) {
            itemsHtml.append("<tr><td colspan=\"3\" style=\"padding: 10px 0; font-weight: 700; border-bottom: 1px solid #e2e8f0; color: #0f172a;\">Dịch vụ sửa chữa</td></tr>");
            for (RepairOrderServiceDetail s : services) {
                String name = s.getService() != null ? s.getService().getServiceName() : "Dịch vụ";
                BigDecimal price = s.getTotalPrice() != null ? s.getTotalPrice() : BigDecimal.ZERO;
                totalAmount = totalAmount.add(price);
                String formattedPrice = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN")).format(price) + " ₫";
                itemsHtml.append("<tr>")
                        .append("<td style=\"padding: 8px 0; color: #334155;\">").append(name).append("</td>")
                        .append("<td style=\"padding: 8px 0; text-align: center; color: #334155;\">1</td>")
                        .append("<td style=\"padding: 8px 0; text-align: right; color: #0f172a; font-weight: 600;\">").append(formattedPrice).append("</td>")
                        .append("</tr>");
            }
        }

        if (parts != null && !parts.isEmpty()) {
            itemsHtml.append("<tr><td colspan=\"3\" style=\"padding: 18px 0 10px 0; font-weight: 700; border-bottom: 1px solid #e2e8f0; color: #0f172a;\">Phụ tùng thay thế</td></tr>");
            for (RepairOrderPart p : parts) {
                String name = p.getPart() != null ? p.getPart().getPartName() : "Phụ tùng";
                int qty = p.getQuantity() != null ? p.getQuantity() : 0;
                BigDecimal price = p.getTotalPrice() != null ? p.getTotalPrice() : BigDecimal.ZERO;
                totalAmount = totalAmount.add(price);
                String formattedPrice = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN")).format(price) + " ₫";
                itemsHtml.append("<tr>")
                        .append("<td style=\"padding: 8px 0; color: #334155;\">").append(name).append("</td>")
                        .append("<td style=\"padding: 8px 0; text-align: center; color: #334155;\">").append(qty).append("</td>")
                        .append("<td style=\"padding: 8px 0; text-align: right; color: #0f172a; font-weight: 600;\">").append(formattedPrice).append("</td>")
                        .append("</tr>");
            }
        }

        String formattedTotal = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN")).format(totalAmount) + " ₫";

        String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;\">"
                + "  <div style=\"background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 30px; text-align: center; color: white;\">"
                + "    <h1 style=\"margin: 0; font-size: 24px; font-weight: 800;\">TIẾP NHẬN SỬA CHỮA</h1>"
                + "    <p style=\"margin: 5px 0 0 0; opacity: 0.9; font-size: 14px;\">GMS Garage - Chăm sóc xe tận tâm</p>"
                + "  </div>"
                + "  <div style=\"padding: 30px; background-color: #ffffff; color: #334155; line-height: 1.6;\">"
                + "    <h2 style=\"color: #0f172a; margin-top: 0; font-size: 18px;\">Xin chào " + customerName + ",</h2>"
                + "    <p>GMS Garage xin thông báo xe của quý khách đã được tiếp nhận thành công vào xưởng dịch vụ và đang tiến hành sửa chữa/bảo dưỡng.</p>"
                + "    <div style=\"background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 6px; padding: 20px; margin: 24px 0;\">"
                + "      <table style=\"width: 100%; border-collapse: collapse;\">"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600; width: 140px;\">Mã phiếu sửa:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">#" + orderId + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Thông tin xe:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a;\">" + vehicleInfo + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Thời gian tiếp nhận:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a;\">" + formattedCreatedDate + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Dự kiến trả xe:</td>"
                + "          <td style=\"padding: 6px 0; color: #ff5500; font-weight: 700;\">" + formattedExpectedDate + "</td>"
                + "        </tr>"
                + "      </table>"
                + "    </div>"
                + "    <h3 style=\"color: #0f172a; margin-top: 24px; font-size: 15px; border-bottom: 2px solid #ff5500; padding-bottom: 6px;\">Danh mục dịch vụ & phụ tùng đã duyệt</h3>"
                + "    <table style=\"width: 100%; border-collapse: collapse; margin-top: 10px;\">"
                + "      <thead>"
                + "        <tr style=\"color: #64748b; font-size: 13px; text-transform: uppercase;\">"
                + "          <th style=\"text-align: left; padding-bottom: 8px;\">Nội dung</th>"
                + "          <th style=\"text-align: center; padding-bottom: 8px; width: 60px;\">SL</th>"
                + "          <th style=\"text-align: right; padding-bottom: 8px; width: 120px;\">Thành tiền</th>"
                + "        </tr>"
                + "      </thead>"
                + "      <tbody>"
                + itemsHtml.toString()
                + "      </tbody>"
                + "      <tfoot>"
                + "        <tr>"
                + "          <td colspan=\"2\" style=\"padding-top: 20px; font-weight: 700; color: #0f172a;\">Tổng chi phí dự kiến:</td>"
                + "          <td style=\"padding-top: 20px; text-align: right; font-weight: 800; color: #ff5500; font-size: 18px;\">" + formattedTotal + "</td>"
                + "        </tr>"
                + "      </tfoot>"
                + "    </table>"
                + "    <p style=\"color: #64748b; font-size: 13px; font-style: italic; margin-top: 24px;\">* Lưu ý: Đây là chi phí dự kiến tạm tính. Nếu phát sinh hạng mục mới trong quá trình sửa chữa, kỹ thuật viên sẽ liên hệ trực tiếp với bạn để xác nhận trước khi tiến hành.</p>"
                + "  </div>"
                + "  <div style=\"background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;\">"
                + "    <p style=\"margin: 0;\">© 2026 GMS Garage System. All rights reserved.</p>"
                + "    <p style=\"margin: 5px 0 0 0;\">Địa chỉ: Đường số 1, Khu đô thị mới, Hà Nội | Hotline: 1900 6868</p>"
                + "  </div>"
                + "</div>";

        sendHtmlEmail(toEmail, subject, htmlContent);
    }

    public void sendRepairOrderCompletedEmail(
            String toEmail,
            String customerName,
            Long orderId,
            String vehicleInfo,
            List<RepairOrderServiceDetail> services,
            List<RepairOrderPart> parts) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;

        String subject = "🔔 GMS Garage - Thông báo xe sửa xong & Sẵn sàng bàn giao #" + orderId;

        StringBuilder itemsHtml = new StringBuilder();
        BigDecimal totalAmount = BigDecimal.ZERO;

        if (services != null && !services.isEmpty()) {
            itemsHtml.append("<tr><td colspan=\"3\" style=\"padding: 10px 0; font-weight: 700; border-bottom: 1px solid #e2e8f0; color: #0f172a;\">Dịch vụ sửa chữa</td></tr>");
            for (RepairOrderServiceDetail s : services) {
                String name = s.getService() != null ? s.getService().getServiceName() : "Dịch vụ";
                BigDecimal price = s.getTotalPrice() != null ? s.getTotalPrice() : BigDecimal.ZERO;
                totalAmount = totalAmount.add(price);
                String formattedPrice = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN")).format(price) + " ₫";
                itemsHtml.append("<tr>")
                        .append("<td style=\"padding: 8px 0; color: #334155;\">").append(name).append("</td>")
                        .append("<td style=\"padding: 8px 0; text-align: center; color: #334155;\">1</td>")
                        .append("<td style=\"padding: 8px 0; text-align: right; color: #0f172a; font-weight: 600;\">").append(formattedPrice).append("</td>")
                        .append("</tr>");
            }
        }

        if (parts != null && !parts.isEmpty()) {
            itemsHtml.append("<tr><td colspan=\"3\" style=\"padding: 18px 0 10px 0; font-weight: 700; border-bottom: 1px solid #e2e8f0; color: #0f172a;\">Phụ tùng thay thế</td></tr>");
            for (RepairOrderPart p : parts) {
                String name = p.getPart() != null ? p.getPart().getPartName() : "Phụ tùng";
                int qty = p.getQuantity() != null ? p.getQuantity() : 0;
                BigDecimal price = p.getTotalPrice() != null ? p.getTotalPrice() : BigDecimal.ZERO;
                totalAmount = totalAmount.add(price);
                String formattedPrice = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN")).format(price) + " ₫";
                itemsHtml.append("<tr>")
                        .append("<td style=\"padding: 8px 0; color: #334155;\">").append(name).append("</td>")
                        .append("<td style=\"padding: 8px 0; text-align: center; color: #334155;\">").append(qty).append("</td>")
                        .append("<td style=\"padding: 8px 0; text-align: right; color: #0f172a; font-weight: 600;\">").append(formattedPrice).append("</td>")
                        .append("</tr>");
            }
        }

        String formattedTotal = java.text.NumberFormat.getIntegerInstance(java.util.Locale.of("vi", "VN")).format(totalAmount) + " ₫";
        String trackingUrl = "http://localhost:5173/repair-tracking?plate=" + vehicleInfo.split(" ")[0];

        String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;\">"
                + "  <div style=\"background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; text-align: center; color: white;\">"
                + "    <h1 style=\"margin: 0; font-size: 24px; font-weight: 800;\">XE ĐÃ SỬA XONG</h1>"
                + "    <p style=\"margin: 5px 0 0 0; opacity: 0.9; font-size: 14px;\">Sẵn sàng bàn giao tới quý khách</p>"
                + "  </div>"
                + "  <div style=\"padding: 30px; background-color: #ffffff; color: #334155; line-height: 1.6;\">"
                + "    <h2 style=\"color: #0f172a; margin-top: 0; font-size: 18px;\">Xin chào " + customerName + ",</h2>"
                + "    <p>Chúng tôi xin vui mừng thông báo quá trình bảo dưỡng & sửa chữa cho xe của quý khách đã hoàn tất tốt đẹp. Xe đã qua kiểm nghiệm chạy thử và sẵn sàng bàn giao.</p>"
                + "    <div style=\"background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 6px; padding: 20px; margin: 24px 0;\">"
                + "      <table style=\"width: 100%; border-collapse: collapse;\">"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600; width: 140px;\">Mã phiếu sửa:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a; font-weight: 700;\">#" + orderId + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Thông tin xe:</td>"
                + "          <td style=\"padding: 6px 0; color: #0f172a;\">" + vehicleInfo + "</td>"
                + "        </tr>"
                + "        <tr>"
                + "          <td style=\"padding: 6px 0; color: #64748b; font-weight: 600;\">Trạng thái xe:</td>"
                + "          <td style=\"padding: 6px 0;\"><span style=\"background-color: #d1fae5; color: #065f46; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700;\">ĐÃ SỬA XONG</span></td>"
                + "        </tr>"
                + "      </table>"
                + "    </div>"
                + "    <h3 style=\"color: #0f172a; margin-top: 24px; font-size: 15px; border-bottom: 2px solid #10b981; padding-bottom: 6px;\">Bảng kê chi phí sửa chữa</h3>"
                + "    <table style=\"width: 100%; border-collapse: collapse; margin-top: 10px;\">"
                + "      <thead>"
                + "        <tr style=\"color: #64748b; font-size: 13px; text-transform: uppercase;\">"
                + "          <th style=\"text-align: left; padding-bottom: 8px;\">Nội dung</th>"
                + "          <th style=\"text-align: center; padding-bottom: 8px; width: 60px;\">SL</th>"
                + "          <th style=\"text-align: right; padding-bottom: 8px; width: 120px;\">Thành tiền</th>"
                + "        </tr>"
                + "      </thead>"
                + "      <tbody>"
                + itemsHtml.toString()
                + "      </tbody>"
                + "      <tfoot>"
                + "        <tr>"
                + "          <td colspan=\"2\" style=\"padding-top: 20px; font-weight: 700; color: #0f172a;\">Tổng chi phí thanh toán:</td>"
                + "          <td style=\"padding-top: 20px; text-align: right; font-weight: 800; color: #10b981; font-size: 18px;\">" + formattedTotal + "</td>"
                + "        </tr>"
                + "      </tfoot>"
                + "    </table>"
                + "    <div style=\"text-align: center; margin: 30px 0 10px 0;\">"
                + "      <a href=\"" + trackingUrl + "\" style=\"display: inline-block; background-color: #10b981; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 15px; box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2);\">"
                + "        Thanh toán & Nhận xe ngay"
                + "      </a>"
                + "    </div>"
                + "    <p style=\"color: #64748b; text-align: center; font-size: 12px; margin-top: 5px;\">Quý khách có thể thanh toán trực tuyến qua VNPAY hoặc thanh toán trực tiếp tại quầy khi nhận xe.</p>"
                + "  </div>"
                + "  <div style=\"background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;\">"
                + "    <p style=\"margin: 0;\">© 2026 GMS Garage System. All rights reserved.</p>"
                + "    <p style=\"margin: 5px 0 0 0;\">Địa chỉ: Đường số 1, Khu đô thị mới, Hà Nội | Hotline: 1900 6868</p>"
                + "  </div>"
                + "</div>";

        sendHtmlEmail(toEmail, subject, htmlContent);
    }
}
