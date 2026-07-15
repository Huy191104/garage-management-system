# 🚗 GMS Garage - Garage Management System

Hệ thống quản lý gara sửa chữa ô tô toàn diện chuyên nghiệp (GMS), tích hợp đặt lịch trực tuyến, theo dõi tiến độ sửa xe thời gian thực, thanh toán hóa đơn qua cổng điện tử VNPay và tích hợp Trợ lý ảo Chatbot AI hỗ trợ 24/7.

Dự án được xây dựng theo kiến trúc phân tầng RESTful API (Spring Boot 3.x ở Backend và ReactJS 19 ở Frontend).

---

## 🛠️ Công Nghệ Áp Dụng

### 1. Backend (Spring Boot API Server)
* **Ngôn ngữ:** Java 21.
* **Framework chính:** Spring Boot v3.x (Web, Data JPA, Security, Mail).
* **Cơ sở dữ liệu:** MySQL.
* **Xác thực & Bảo mật:** Spring Security 6, Token bảo mật **JWT** không lưu trạng thái (Stateless), mã hóa mật khẩu bằng **BCrypt**.
* **Dịch vụ tích hợp:** 
  * Cổng thanh toán trực tuyến **VNPay Sandbox**.
  * Dịch vụ gửi Email tự động thông qua **Java Mail Sender (SMTP)**.
  * API Chatbot AI Mock thông minh giải đáp sự cố và triệu chứng xe tự động.
* **Tài liệu hóa API:** Springdoc OpenAPI v2 (Swagger UI).

### 2. Frontend (React Client & Admin)
* **Thư viện chính:** ReactJS v19.
* **Công cụ đóng gói:** Vite.
* **Định tuyến:** React Router DOM.
* **Kết nối HTTP Client:** Axios kết hợp cơ chế Request/Response Interceptors tự động đính kèm Token JWT và tự chuyển hướng về `/login` nếu hết hạn token (401 Unauthorized).
* **Thiết kế giao diện:** CSS Vanilla thiết kế theo phong cách Dark Mode cao cấp, kính mờ (glassmorphism) và micro-animations mượt mà.
* **Rich Text Editor:** `react-quill-new` (Hỗ trợ hoàn hảo React 19).

---

## 🌟 Các Tính Năng Cốt Lõi

### 👤 1. Phân hệ Khách hàng (User Portal)
* **Trang chủ:** Banner động trượt đẹp mắt, giới thiệu dịch vụ gara, mã khuyến mãi và danh sách **Tin tức mới nhất** (lọc sạch mã HTML).
* **Trợ lý ảo Chatbot AI:** Nút bong bóng chat nổi nhấp nháy, mở ra khung chat kính mờ, cung cấp gợi ý nhanh và tư vấn gói dịch vụ phù hợp dựa trên **Triệu chứng xe** của khách (phanh kêu, lốp mòn, lỗi động cơ...). Lịch sử chat được cách ly bảo mật theo từng `userId` trên sessionStorage.
* **Đặt lịch hẹn trực tuyến:** Quy trình 4 bước tinh gọn (Chọn xe cá nhân -> Chọn dịch vụ -> Chọn kỹ thuật viên phụ trách yêu thích -> Chọn ngày giờ trống trên lịch của xưởng).
* **Theo dõi tiến độ sửa chữa xe (Real-time Tracking):** Xem xe đang sửa đến giai đoạn nào (Chuẩn bị sửa -> Đang sửa -> Đã sửa xong).
* **Thanh toán trực tuyến VNPay:** Tích hợp nút thanh toán hóa đơn sửa xe qua cổng VNPay Sandbox, tự động chuyển hướng nhận kết quả thanh toán.
* **Quản lý Xe cá nhân:** Đăng ký biển số xe, hãng xe, đời xe để lưu hồ sơ sửa chữa lâu dài.
* **Trang hỗ trợ đa năng:** FAQs dạng Accordion, chính sách bảo hành phụ tùng và quy định sử dụng.

### 💼 2. Phân hệ Quản trị (Admin Dashboard)
* **Bảng điều khiển (Dashboard):** Biểu đồ doanh thu tổng, thống kê lịch hẹn mới và số lượng xe đang sửa chữa.
* **Quản lý Lịch hẹn:** Tiếp nhận lịch hẹn online, phê duyệt hoặc từ chối lịch hẹn.
* **Lập Phiếu sửa chữa (Repair Order):**
  * Gán kỹ thuật viên sửa chữa trực tiếp cho xe.
  * Chọn các gói dịch vụ và các phụ tùng thay thế từ kho phụ tùng.
  * Hệ thống tự động tính tổng tiền và **tự động giảm trừ số lượng tồn kho vật lý** của phụ tùng tương ứng.
* **Quản lý Hóa đơn:** Xuất hóa đơn từ phiếu sửa chữa, theo dõi và ghi nhận trạng thái thanh toán.
* **Quản lý Kho Phụ tùng:** Theo dõi số lượng tồn kho phụ tùng, giá nhập và giá bán lẻ.
* **Quản lý Dịch vụ:** Thiết lập danh sách các gói dịch vụ sửa xe kèm đơn giá chuẩn.
* **Quản lý Tin tức:** Viết bài viết hướng dẫn kỹ thuật, khuyến mãi sử dụng Quill Editor.
* **Quản lý Tài khoản & Phân quyền:** Quản trị viên phân quyền tài khoản (Admin, Manager, Staff, Technician, Customer).

---

## 📂 Hướng Dẫn Cài Đặt và Khởi Chạy

### 1. Chuẩn bị môi trường
* Đã cài đặt **Java 21 (JDK 21)** và thiết lập `JAVA_HOME`.
* Đã cài đặt **Node.js** (Phiên bản v20 trở lên).
* Đã cài đặt **MySQL Server** và khởi tạo một database trống tên là `garage_db`.

### 2. Cấu hình & Khởi chạy Backend (Spring Boot)
1. Di chuyển vào thư mục `backend/garage-management`.
2. Mở file `src/main/resources/application.properties` và cấu hình kết nối database MySQL của bạn:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/garage_db?useSSL=false&serverTimezone=UTC
   spring.datasource.username=YOUR_MYSQL_USERNAME
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```
3. Chạy lệnh Maven để biên dịch và khởi chạy dự án:
   * Trên Windows: `.\mvnw.cmd spring-boot:run`
   * Trên Linux/macOS: `./mvnw spring-boot:run`
4. Backend sẽ tự động chạy trên cổng `8080`. Hệ thống tự động khởi tạo các bảng MySQL và di trú (seed) dữ liệu tài khoản admin mặc định (`admin`/`admin123`) cùng các danh mục hãng xe, dịch vụ, phụ tùng mẫu.
5. Tài liệu API Swagger UI có thể truy cập tại: `http://localhost:8080/swagger-ui/index.html`.

### 3. Cài đặt & Khởi chạy Frontend (ReactJS)
1. Di chuyển vào thư mục `frontend/garage-client`.
2. Chạy lệnh cài đặt các package phụ thuộc:
   ```bash
   npm install
   ```
3. Khởi chạy dev server của Vite:
   ```bash
   npm run dev
   ```
4. Mở trình duyệt truy cập vào địa chỉ mặc định: `http://localhost:5173`.

---

## ☁️ Hướng Dẫn Deploy Lên Internet Thật
Để triển khai hệ thống online phục vụ chấm đồ án từ xa, bạn tham khảo tài liệu hướng dẫn deploy chi tiết tại:
👉 [Tài liệu hướng dẫn deploy dự án](file:///C:/Users/user/.gemini/antigravity-ide/brain/817c01c6-3ada-4c99-85f8-4c77308f66f7/deployment_guide.md)
