package com.garage.management.service;

import com.garage.management.dto.ChatRequest;
import com.garage.management.dto.ChatResponse;
import org.springframework.stereotype.Service;

import java.util.Locale;

@Service
public class AiChatService {

    public ChatResponse getReply(ChatRequest request) {
        String userMessage = request.getMessage();
        if (userMessage == null || userMessage.trim().isEmpty()) {
            return ChatResponse.builder()
                    .reply("Chào bạn! Tôi có thể giúp gì cho bạn hôm nay?")
                    .build();
        }

        String msg = userMessage.toLowerCase(Locale.ROOT).trim();
        String reply;

        // 1. Chào hỏi
        if (msg.contains("xin chào") || msg.contains("hello") || msg.contains("hi") || msg.equals("chao") || msg.equals("alo") || msg.startsWith("chào")) {
            reply = "Xin chào! Con bot Trợ lý ảo GMS Garage rất vui được hỗ trợ bạn. Bạn cần tư vấn về dịch vụ sửa chữa, bảng giá hay đặt lịch hẹn ạ?";
        }
        // 2. Địa chỉ, vị trí
        else if (msg.contains("địa chỉ") || msg.contains("ở đâu") || msg.contains("vị trí") || msg.contains("bản đồ") || msg.contains("đường đi") || msg.contains("dia chi")) {
            reply = "GMS Garage tọa lạc tại **Số 1 Đại Cồ Việt, Quận Hai Bà Trưng, Hà Nội**. Bạn có thể tra cứu bản đồ hoặc ghé trực tiếp garage của chúng tôi để được kiểm tra xe miễn phí nhé!";
        }
        // 3. Giờ làm việc, giờ mở cửa
        else if (msg.contains("giờ") || msg.contains("mở cửa") || msg.contains("làm việc") || msg.contains("thoigian") || msg.contains("open")) {
            reply = "GMS Garage mở cửa hoạt động từ **8:00 đến 18:00 tất cả các ngày trong tuần (từ Thứ 2 đến Chủ Nhật)**, sẵn sàng phục vụ quý khách bất cứ lúc nào.";
        }
        // 4. Liên hệ, hotline, điện thoại
        else if (msg.contains("hotline") || msg.contains("sđt") || msg.contains("điện thoại") || msg.contains("liên hệ") || msg.contains("lien he") || msg.contains("số điện thoại")) {
            reply = "Bạn có thể liên hệ trực tiếp với GMS Garage qua các kênh sau:\n" +
                    "- 📞 **Hotline hỗ trợ 24/7:** 1900 1234\n" +
                    "- ✉️ **Email:** support@gms.com\n" +
                    "- Hoặc nhấn vào mục **Liên hệ** trên menu để gửi yêu cầu hỗ trợ trực tuyến.";
        }
        // 5. Đặt lịch, booking
        else if (msg.contains("đặt lịch") || msg.contains("booking") || msg.contains("lịch hẹn") || msg.contains("dat lich") || msg.contains("hen lich")) {
            reply = "Để đặt lịch hẹn sửa chữa/bảo dưỡng tại GMS Garage, bạn có thể thực hiện nhanh bằng cách:\n" +
                    "1. Nhấn vào mục **Đặt lịch** trên thanh điều hướng đầu trang.\n" +
                    "2. Điền form đặt lịch hẹn nhanh ở bên phải trang chủ.\n" +
                    "Sau khi đặt thành công, hệ thống sẽ gửi mã lịch hẹn qua SMS/Email và chuyên viên của chúng tôi sẽ gọi điện xác nhận ngay.";
        }
        // 6. Dịch vụ
        else if (msg.contains("dịch vụ") || msg.contains("sửa chữa") || msg.contains("bảo dưỡng") || msg.contains("làm gì") || msg.contains("dich vu")) {
            reply = "GMS Garage cung cấp các gói dịch vụ chăm sóc xe toàn diện chuyên nghiệp bao gồm:\n" +
                    "- 🛠️ **Bảo dưỡng định kỳ** (thay lọc gió, kiểm tra hệ thống điện...)\n" +
                    "- 🚗 **Sửa chữa động cơ** chuyên sâu, chẩn đoán lỗi bằng thiết bị chuyên hãng\n" +
                    "- 🛢️ **Thay dầu nhớt** động cơ chính hãng chất lượng cao\n" +
                    "- 🛑 **Kiểm tra, bảo dưỡng hệ thống phanh** an toàn\n" +
                    "- ⚙️ **Hệ thống điều hòa** (vệ sinh, nạp gas máy lạnh)\n" +
                    "- 🛞 **Dịch vụ lốp xe** (cân mâm, chỉnh thước lái, thay lốp).\n" +
                    "Hãy bấm vào mục **Dịch vụ** ở menu để xem chi tiết từng danh mục dịch vụ.";
        }
        // 7. Giá cả, bảng giá, chi phí
        else if (msg.contains("giá") || msg.contains("bao nhiêu") || msg.contains("bảng giá") || msg.contains("chi phí") || msg.contains("tiền")) {
            reply = "Mức giá dịch vụ tại GMS Garage rất cạnh tranh và minh bạch. Chi phí cụ thể sẽ phụ thuộc vào từng loại xe, tình trạng thực tế và phụ tùng thay thế. \n\n" +
                    "Để có bảng giá chi tiết, bạn có thể ghé trực tiếp garage để kỹ thuật viên kiểm tra xe miễn phí hoặc liên hệ Hotline **1900 1234** để được báo giá ước lượng trước nhé!";
        }
        // 8. Bảo hành, chính sách
        else if (msg.contains("bảo hành") || msg.contains("bao hanh") || msg.contains("chính sách")) {
            reply = "Tất cả các dịch vụ sửa chữa và phụ tùng thay thế tại GMS Garage đều được áp dụng chính sách bảo hành uy tín từ **6 đến 12 tháng**.\n\n" +
                    "Bạn có thể xem chi tiết điều khoản bảo hành tại mục **Chính sách bảo hành** ở footer chân trang hoặc liên hệ quầy thu ngân khi thanh toán.";
        }
        // Triệu chứng 1: Hệ thống phanh
        else if (msg.contains("phanh") && (msg.contains("kêu") || msg.contains("két") || msg.contains("rít") || msg.contains("không ăn") || msg.contains("nặng") || msg.contains("hỏng") || msg.contains("thắng"))) {
            reply = "Dựa trên triệu chứng phanh kêu két két, phanh không ăn hoặc phanh nặng, xe của bạn có thể đã bị mòn má phanh hoặc thiếu dầu phanh.\n\n" +
                    "👉 **Khuyên dùng:** Bạn nên chọn dịch vụ **Bảo dưỡng hệ thống phanh** để kỹ thuật viên tháo bánh, kiểm tra má phanh, đĩa phanh và dầu phanh nhằm đảm bảo an toàn tuyệt đối khi di chuyển.";
        }
        // Triệu chứng 2: Lốp xe, lái lệch
        else if (msg.contains("lốp") || msg.contains("vô lăng") || msg.contains("rung") || msg.contains("lệch") || msg.contains("xóc") || msg.contains("bánh xe")) {
            reply = "Nếu xe có hiện tượng đi bị xóc nảy, vô lăng bị lệch sang một bên khi lái thẳng, lốp mòn không đều hoặc lốp bị non hơi/nứt nẻ:\n\n" +
                    "👉 **Khuyên dùng:** Bạn nên chọn nhóm dịch vụ **Chăm sóc lốp xe** (cân bằng động bánh xe, chỉnh độ chụm thước lái, đảo lốp định kỳ hoặc thay lốp chính hãng) để xe vận hành êm ái, tránh mòn lốp mất an toàn.";
        }
        // Triệu chứng 3: Động cơ, khói, khó nổ
        else if (msg.contains("động cơ") || msg.contains("máy kêu") || msg.contains("khó nổ") || msg.contains("khói") || msg.contains("yếu") || msg.contains("hao xăng") || msg.contains("check engine") || msg.contains("cá vàng") || msg.contains("máy giật")) {
            reply = "Các hiện tượng như động cơ kêu to lạ, khó khởi động, xả khói đen/khói xanh, xe đi bị giật cục, hao xăng bất thường hoặc đèn báo lỗi động cơ (Check Engine) sáng lên:\n\n" +
                    "👉 **Khuyên dùng:** Bạn nên đưa xe đến để chọn gói **Sửa chữa động cơ**. Kỹ thuật viên GMS sẽ sử dụng thiết bị chẩn đoán lỗi chuyên hãng OBD2 để quét mã lỗi và sửa chữa triệt để.";
        }
        // Triệu chứng 4: Điều hòa, máy lạnh
        else if (msg.contains("điều hòa") && (msg.contains("không mát") || msg.contains("nóng") || msg.contains("hôi") || msg.contains("gió thổi") || msg.contains("yếu") || msg.contains("máy lạnh"))) {
            reply = "Nếu hệ thống điều hòa ô tô chỉ thổi ra gió nhưng không mát, mát không sâu, hoặc phát ra mùi ẩm mốc khó chịu:\n\n" +
                    "👉 **Khuyên dùng:** Bạn nên chọn dịch vụ **Hệ thống điều hòa** để được vệ sinh nội soi giàn lạnh, thay lọc gió điều hòa và nạp gas máy lạnh bổ sung.";
        }
        // Triệu chứng 5: Thay dầu nhớt
        else if (msg.contains("thay dầu") || msg.contains("nhớt") || msg.contains("cạn nhớt") || msg.contains("đen nhớt")) {
            reply = "Định kỳ sau mỗi **5.000 km đến 10.000 km** tùy loại dầu, bạn cần thay dầu động cơ để bảo vệ các chi tiết máy.\n\n" +
                    "👉 **Khuyên dùng:** Bạn nên chọn dịch vụ **Thay dầu nhớt** để xả bỏ dầu cũ, thay thế lọc dầu mới và châm dầu nhớt Castrol/Mobil chính hãng phù hợp với xe.";
        }
        // 9. Khuyến mãi, mã giảm giá
        else if (msg.contains("khuyến mãi") || msg.contains("giảm giá") || msg.contains("mã") || msg.contains("discount") || msg.contains("code") || msg.contains("khuyen mai")) {
            reply = "GMS đang có các chương trình khuyến mãi nổi bật tại trang chủ như:\n" +
                    "- Giảm **20%** thay dầu nhớt động cơ\n" +
                    "- Giảm **15%** cho dịch vụ bảo dưỡng hệ thống phanh.\n" +
                    "Bạn hãy chú ý sao chép **Mã giảm giá** (ví dụ: `SUMMER20`) ở mục khuyến mãi trang chủ để điền vào ô mã giảm giá khi thanh toán trực tuyến nhé!";
        }
        // 10. Cảm ơn
        else if (msg.contains("cảm ơn") || msg.contains("cám ơn") || msg.contains("thank") || msg.equals("ok") || msg.equals("okie")) {
            reply = "Dạ không có gì ạ! Chúc bạn lái xe an toàn trên mọi nẻo đường. Nếu cần hỗ trợ thêm, bạn cứ nhắn cho tôi nhé! 😊";
        }
        // 11. Các câu hỏi khác
        else {
            reply = "Cảm ơn câu hỏi của bạn. Vì câu hỏi mang tính chuyên môn cao hoặc thông tin chưa rõ, bạn có thể gọi trực tiếp hotline kỹ thuật **1900 1234** hoặc nhấn **Đặt lịch hẹn** để kỹ thuật viên lành nghề của GMS Garage kiểm tra và giải đáp trực tiếp cho bạn nhé!";
        }

        return ChatResponse.builder()
                .reply(reply)
                .build();
    }
}
