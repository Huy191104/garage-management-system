package com.garage.management.controller;

import com.garage.management.config.VnPayConfig;
import com.garage.management.dto.ApiResponse;
import com.garage.management.entity.Invoice;
import com.garage.management.entity.RepairOrder;
import com.garage.management.repository.InvoiceRepository;
import com.garage.management.repository.RepairOrderRepository;
import com.garage.management.service.EmailService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final VnPayConfig vnPayConfig;
    private final InvoiceRepository invoiceRepository;
    private final RepairOrderRepository repairOrderRepository;
    private final EmailService emailService;

    @GetMapping("/create-vnpay-payment/{invoiceId}")
    public ApiResponse<Map<String, String>> createPayment(@PathVariable Long invoiceId, HttpServletRequest req) throws UnsupportedEncodingException {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        String vnp_Version = "2.1.0";
        String vnp_Command = "pay";
        String vnp_TxnRef = invoice.getId() + "_" + VnPayConfig.getRandomNumber(8);
        String vnp_TmnCode = vnPayConfig.getTmnCode();

        long amount = invoice.getTotalAmount().multiply(java.math.BigDecimal.valueOf(100)).longValue();

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", vnp_Version);
        vnp_Params.put("vnp_Command", vnp_Command);
        vnp_Params.put("vnp_TmnCode", vnp_TmnCode);
        vnp_Params.put("vnp_Amount", String.valueOf(amount));
        vnp_Params.put("vnp_CurrCode", "VND");
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", "Thanh toan hoa don #" + invoice.getId());
        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", vnPayConfig.getReturnUrl());
        vnp_Params.put("vnp_IpAddr", VnPayConfig.getIpAddress(req));

        Calendar cld = Calendar.getInstance(TimeZone.getTimeZone("Etc/GMT+7"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        String vnp_CreateDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

        cld.add(Calendar.MINUTE, 15);
        String vnp_ExpireDate = formatter.format(cld.getTime());
        vnp_Params.put("vnp_ExpireDate", vnp_ExpireDate);

        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);
        
        List<String> hashParts = new ArrayList<>();
        List<String> queryParts = new ArrayList<>();
        for (String fieldName : fieldNames) {
            String fieldValue = vnp_Params.get(fieldName);
            if ((fieldValue != null) && (!fieldValue.isEmpty())) {
                String encodedKey = URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString());
                String encodedValue = URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString());
                hashParts.add(encodedKey + "=" + encodedValue);
                queryParts.add(encodedKey + "=" + encodedValue);
            }
        }
        String hashData = String.join("&", hashParts);
        String queryUrl = String.join("&", queryParts);

        String vnp_SecureHash = VnPayConfig.hmacSHA512(vnPayConfig.getHashSecret(), hashData);
        queryUrl += "&vnp_SecureHash=" + vnp_SecureHash;
        String paymentUrl = vnPayConfig.getPayUrl() + "?" + queryUrl;

        Map<String, String> result = new HashMap<>();
        result.put("paymentUrl", paymentUrl);

        return ApiResponse.<Map<String, String>>builder()
                .success(true)
                .message("Generate payment URL successfully")
                .data(result)
                .build();
    }

    @GetMapping("/verify-vnpay-payment")
    public ApiResponse<Map<String, String>> verifyPayment(@RequestParam Map<String, String> requestParams) {
        String vnp_SecureHash = requestParams.get("vnp_SecureHash");
        if (vnp_SecureHash == null) {
            return ApiResponse.<Map<String, String>>builder()
                    .success(false)
                    .message("Missing secure hash")
                    .build();
        }

        // Lọc chỉ giữ lại các tham số bắt đầu bằng "vnp_" và không phải là Hash
        Map<String, String> paramsToSign = new HashMap<>();
        for (Map.Entry<String, String> entry : requestParams.entrySet()) {
            String key = entry.getKey();
            String val = entry.getValue();
            if (key.startsWith("vnp_") && !key.equals("vnp_SecureHash") && !key.equals("vnp_SecureHashType")) {
                paramsToSign.put(key, val);
            }
        }

        List<String> fieldNames = new ArrayList<>(paramsToSign.keySet());
        Collections.sort(fieldNames);
        
        // Cách 1: Sử dụng mã hóa US_ASCII (Chuẩn VNPAY 2.0 / 2.1 nguyên bản dùng dấu + cho khoảng trắng)
        List<String> signPartsAscii = new ArrayList<>();
        for (String fieldName : fieldNames) {
            String fieldValue = paramsToSign.get(fieldName);
            if ((fieldValue != null) && (!fieldValue.isEmpty())) {
                try {
                    String encodedKey = URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString());
                    String encodedValue = URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString());
                    signPartsAscii.add(encodedKey + "=" + encodedValue);
                } catch (Exception e) {
                    // Ignore
                }
            }
        }
        String signDataAscii = String.join("&", signPartsAscii);
        String hashAscii = VnPayConfig.hmacSHA512(vnPayConfig.getHashSecret(), signDataAscii);

        // Cách 2: Sử dụng mã hóa UTF-8 kết hợp đổi dấu + thành %20 (Chuẩn VNPAY mới / Axios serialize)
        List<String> signPartsUtf8 = new ArrayList<>();
        for (String fieldName : fieldNames) {
            String fieldValue = paramsToSign.get(fieldName);
            if ((fieldValue != null) && (!fieldValue.isEmpty())) {
                try {
                    String encodedKey = URLEncoder.encode(fieldName, StandardCharsets.UTF_8.toString()).replaceAll("\\+", "%20");
                    String encodedValue = URLEncoder.encode(fieldValue, StandardCharsets.UTF_8.toString()).replaceAll("\\+", "%20");
                    signPartsUtf8.add(encodedKey + "=" + encodedValue);
                } catch (Exception e) {
                    // Ignore
                }
            }
        }
        String signDataUtf8 = String.join("&", signPartsUtf8);
        String hashUtf8 = VnPayConfig.hmacSHA512(vnPayConfig.getHashSecret(), signDataUtf8);

        // Cách 3: Sử dụng giá trị thô gốc không qua mã hóa URL (Dành cho một số phiên bản Callback)
        List<String> signPartsRaw = new ArrayList<>();
        for (String fieldName : fieldNames) {
            String fieldValue = paramsToSign.get(fieldName);
            if ((fieldValue != null) && (!fieldValue.isEmpty())) {
                signPartsRaw.add(fieldName + "=" + fieldValue);
            }
        }
        String signDataRaw = String.join("&", signPartsRaw);
        String hashRaw = VnPayConfig.hmacSHA512(vnPayConfig.getHashSecret(), signDataRaw);

        boolean isMatched = hashAscii.equalsIgnoreCase(vnp_SecureHash) 
                         || hashUtf8.equalsIgnoreCase(vnp_SecureHash) 
                         || hashRaw.equalsIgnoreCase(vnp_SecureHash);

        try {
            java.nio.file.Files.writeString(
                java.nio.file.Paths.get("d:/garage-management-system/vnpay_debug.txt"),
                "=== GMS VNPAY VERIFY DEBUG ===\n" +
                "Request Params: " + requestParams + "\n" +
                "Filtered Params: " + paramsToSign + "\n" +
                "Received Hash: " + vnp_SecureHash + "\n" +
                "Method A (US_ASCII) Hash: " + hashAscii + " (Match: " + hashAscii.equalsIgnoreCase(vnp_SecureHash) + ")\n" +
                "Method B (UTF-8 %20) Hash: " + hashUtf8 + " (Match: " + hashUtf8.equalsIgnoreCase(vnp_SecureHash) + ")\n" +
                "Method C (Raw) Hash: " + hashRaw + " (Match: " + hashRaw.equalsIgnoreCase(vnp_SecureHash) + ")\n" +
                "Match Result: " + isMatched + "\n",
                java.nio.file.StandardOpenOption.CREATE,
                java.nio.file.StandardOpenOption.TRUNCATE_EXISTING
            );
        } catch (Exception e) {
            e.printStackTrace();
        }

        System.out.println("=== GMS VNPAY VERIFY MULTI-MATCH DEBUG ===");
        System.out.println("Request Params: " + requestParams);
        System.out.println("Received Hash: " + vnp_SecureHash);
        System.out.println("Method A (US_ASCII) Hash: " + hashAscii + " (Match: " + hashAscii.equalsIgnoreCase(vnp_SecureHash) + ")");
        System.out.println("Method B (UTF-8 %20) Hash: " + hashUtf8 + " (Match: " + hashUtf8.equalsIgnoreCase(vnp_SecureHash) + ")");
        System.out.println("Method C (Raw) Hash: " + hashRaw + " (Match: " + hashRaw.equalsIgnoreCase(vnp_SecureHash) + ")");
        System.out.println("Final Match Result: " + isMatched);

        if (!isMatched) {
            return ApiResponse.<Map<String, String>>builder()
                    .success(false)
                    .message("Invalid payment signature")
                    .build();
        }

        String vnp_ResponseCode = requestParams.get("vnp_ResponseCode");
        if ("00".equals(vnp_ResponseCode)) {
            String vnp_TxnRef = requestParams.get("vnp_TxnRef");
            Long invoiceId = Long.parseLong(vnp_TxnRef.split("_")[0]);

            Invoice invoice = invoiceRepository.findById(invoiceId)
                    .orElseThrow(() -> new RuntimeException("Invoice not found"));

            invoice.setStatus("PAID");
            invoice.setPaymentMethod("VNPAY");
            invoiceRepository.save(invoice);

            RepairOrder repairOrder = invoice.getRepairOrder();
            if (repairOrder != null) {
                repairOrder.setStatus("DONE");
                repairOrderRepository.save(repairOrder);
            }

            // Gửi email xác nhận thanh toán thành công
            try {
                String toEmail = null;
                String customerName = "Quý khách";
                String vehicleInfo = "Phương tiện của bạn";

                if (repairOrder != null && repairOrder.getVehicle() != null) {
                    vehicleInfo = repairOrder.getVehicle().getLicensePlate() + " - " 
                                + (repairOrder.getVehicle().getBrand() != null ? repairOrder.getVehicle().getBrand().getName() : "") 
                                + " " + repairOrder.getVehicle().getModel();
                    
                    if (repairOrder.getVehicle().getCustomer() != null) {
                        toEmail = repairOrder.getVehicle().getCustomer().getEmail();
                        customerName = repairOrder.getVehicle().getCustomer().getFullName();
                    }
                }

                if (toEmail != null && !toEmail.trim().isEmpty()) {
                    emailService.sendInvoiceEmail(toEmail, customerName, invoice.getId(), invoice.getTotalAmount(), vehicleInfo);
                }
            } catch (Exception e) {
                System.err.println("Failed to send payment email: " + e.getMessage());
            }

            Map<String, String> response = new HashMap<>();
            response.put("invoiceId", String.valueOf(invoiceId));
            response.put("status", "PAID");

            return ApiResponse.<Map<String, String>>builder()
                    .success(true)
                    .message("Payment verified successfully")
                    .data(response)
                    .build();
        }

        return ApiResponse.<Map<String, String>>builder()
                .success(false)
                .message("Payment failed with response code: " + vnp_ResponseCode)
                .build();
    }
}
