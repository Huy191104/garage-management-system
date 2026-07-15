package com.garage.management.service;

import com.garage.management.dto.InvoiceRequest;
import com.garage.management.dto.InvoiceResponse;
import com.garage.management.entity.Invoice;
import com.garage.management.entity.RepairOrder;
import com.garage.management.entity.RepairOrderPart;
import com.garage.management.entity.RepairOrderServiceDetail;
import com.garage.management.entity.Promotion;
import com.garage.management.repository.InvoiceRepository;
import com.garage.management.repository.PromotionRepository;
import com.garage.management.repository.RepairOrderPartRepository;
import com.garage.management.repository.RepairOrderRepository;
import com.garage.management.repository.RepairOrderServiceDetailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final RepairOrderRepository repairOrderRepository;
    private final RepairOrderServiceDetailRepository serviceDetailRepository;
    private final RepairOrderPartRepository repairOrderPartRepository;
    private final PromotionRepository promotionRepository;

    // CREATE
    public InvoiceResponse create(
            InvoiceRequest request) {

        RepairOrder repairOrder =
                repairOrderRepository.findById(
                                request.getRepairOrderId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Repair order not found"));

        Invoice invoice;
        java.util.Optional<Invoice> existingOpt = invoiceRepository.findByRepairOrderId(request.getRepairOrderId());

        if (existingOpt.isPresent()) {
            Invoice existing = existingOpt.get();
            if ("PAID".equals(existing.getStatus())) {
                throw new RuntimeException("Hóa đơn đã được thanh toán thành công trước đó");
            }
            invoice = existing;
        } else {
            invoice = new Invoice();
            invoice.setRepairOrder(repairOrder);
        }

        List<RepairOrderServiceDetail> serviceDetails =
                serviceDetailRepository.findByRepairOrderId(
                        repairOrder.getId());

        BigDecimal serviceAmount =
                serviceDetails.stream()
                        .map(RepairOrderServiceDetail::getTotalPrice)
                        .reduce(BigDecimal.ZERO,
                                BigDecimal::add);

        List<RepairOrderPart> repairOrderParts =
                repairOrderPartRepository.findByRepairOrderId(
                        repairOrder.getId());

        BigDecimal partAmount =
                repairOrderParts.stream()
                        .map(RepairOrderPart::getTotalPrice)
                        .reduce(BigDecimal.ZERO,
                                BigDecimal::add);

        BigDecimal totalAmount =
                serviceAmount.add(partAmount);
        BigDecimal discountAmount = BigDecimal.ZERO;
        String appliedDiscountCode = null;

        if (request.getDiscountCode() != null && !request.getDiscountCode().trim().isEmpty()) {
            String cleanCode = request.getDiscountCode().trim();
            Promotion promotion = promotionRepository.findByCode(cleanCode)
                    .orElseThrow(() -> new RuntimeException("Mã khuyến mãi không tồn tại"));

            LocalDate today = LocalDate.now();
            if (!"ACTIVE".equals(promotion.getStatus()) || today.isBefore(promotion.getStartDate()) || today.isAfter(promotion.getEndDate())) {
                throw new RuntimeException("Mã khuyến mãi đã hết hạn hoặc chưa được kích hoạt");
            }

            if (!isPromotionApplicableToOrder(promotion, serviceDetails)) {
                throw new RuntimeException("Mã khuyến mãi này chỉ áp dụng cho dịch vụ cụ thể trong chương trình và không có trong phiếu sửa chữa của bạn.");
            }

            BigDecimal discountPct = promotion.getDiscountPercentage();
            if (discountPct != null && discountPct.compareTo(BigDecimal.ZERO) > 0) {
                discountAmount = totalAmount.multiply(discountPct).divide(new BigDecimal("100"), 2, java.math.RoundingMode.HALF_UP);
                totalAmount = totalAmount.subtract(discountAmount);
                if (totalAmount.compareTo(BigDecimal.ZERO) < 0) {
                    totalAmount = BigDecimal.ZERO;
                }
                appliedDiscountCode = cleanCode;
            }
        }

        invoice.setInvoiceDate(LocalDateTime.now());
        invoice.setServiceAmount(serviceAmount);
        invoice.setPartAmount(partAmount);
        invoice.setTotalAmount(totalAmount);
        invoice.setPaymentMethod(request.getPaymentMethod());
        invoice.setStatus(request.getStatus());
        invoice.setDiscountCode(appliedDiscountCode);
        invoice.setDiscountAmount(discountAmount);

        if ("PAID".equals(request.getStatus())) {
            repairOrder.setStatus("DONE");
            repairOrderRepository.save(repairOrder);
        }

        invoice = invoiceRepository.save(invoice);

        return mapToResponse(invoice);
    }

    // GET ALL
    public List<InvoiceResponse> getAll() {

        return invoiceRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public InvoiceResponse getById(Long id) {

        Invoice invoice =
                invoiceRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"));

        return mapToResponse(invoice);
    }

    // UPDATE
    public InvoiceResponse update(
            Long id, InvoiceRequest request) {

        Invoice invoice =
                invoiceRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Invoice not found"));

        invoice.setPaymentMethod(
                request.getPaymentMethod());
        invoice.setStatus(
                request.getStatus());

        if ("PAID".equals(request.getStatus())) {
            RepairOrder repairOrder = invoice.getRepairOrder();
            if (repairOrder != null) {
                repairOrder.setStatus("DONE");
                repairOrderRepository.save(repairOrder);
            }
        }

        invoice = invoiceRepository.save(invoice);

        return mapToResponse(invoice);
    }

    // DELETE
    public void delete(Long id) {

        if (!invoiceRepository.existsById(id)) {
            throw new RuntimeException(
                    "Invoice not found");
        }

        invoiceRepository.deleteById(id);
    }

    // MAPPER
    private InvoiceResponse mapToResponse(
            Invoice invoice) {

        return InvoiceResponse.builder()
                .id(invoice.getId())
                .repairOrderId(
                        invoice.getRepairOrder().getId())
                .invoiceDate(invoice.getInvoiceDate())
                .serviceAmount(invoice.getServiceAmount())
                .partAmount(invoice.getPartAmount())
                .totalAmount(invoice.getTotalAmount())
                .paymentMethod(invoice.getPaymentMethod())
                .status(invoice.getStatus())
                .discountCode(invoice.getDiscountCode())
                .discountAmount(invoice.getDiscountAmount())
                .build();
    }

    private boolean isPromotionApplicableToOrder(Promotion promotion, List<RepairOrderServiceDetail> serviceDetails) {
        if (promotion == null || serviceDetails == null || serviceDetails.isEmpty()) {
            return false;
        }
        
        String promoTitle = promotion.getTitle().toLowerCase();
        
        boolean isServiceSpecificPromo = false;
        String[] keywords = {"nhớt", "dầu", "phanh", "thắng", "lốp", "vỏ", "bánh", "ắc quy", "pin", "bình", "điều hòa", "lạnh", "máy lạnh", "động cơ", "máy"};
        
        for (String kw : keywords) {
            if (promoTitle.contains(kw)) {
                isServiceSpecificPromo = true;
                break;
            }
        }
        
        if (!isServiceSpecificPromo) {
            return true;
        }
        
        for (RepairOrderServiceDetail detail : serviceDetails) {
            if (detail.getService() != null && detail.getService().getServiceName() != null) {
                String serviceName = detail.getService().getServiceName().toLowerCase();
                for (String kw : keywords) {
                    if (promoTitle.contains(kw) && serviceName.contains(kw)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
}