package com.garage.management.service;

import com.garage.management.dto.InvoiceRequest;
import com.garage.management.dto.InvoiceResponse;
import com.garage.management.entity.Invoice;
import com.garage.management.entity.RepairOrder;
import com.garage.management.entity.RepairOrderPart;
import com.garage.management.entity.RepairOrderServiceDetail;
import com.garage.management.repository.InvoiceRepository;
import com.garage.management.repository.RepairOrderPartRepository;
import com.garage.management.repository.RepairOrderRepository;
import com.garage.management.repository.RepairOrderServiceDetailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final RepairOrderRepository repairOrderRepository;
    private final RepairOrderServiceDetailRepository serviceDetailRepository;
    private final RepairOrderPartRepository repairOrderPartRepository;

    // CREATE
    public InvoiceResponse create(
            InvoiceRequest request) {

        RepairOrder repairOrder =
                repairOrderRepository.findById(
                                request.getRepairOrderId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Repair order not found"));

        if (invoiceRepository.existsByRepairOrderId(
                request.getRepairOrderId())) {

            throw new RuntimeException(
                    "Invoice already exists");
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

        Invoice invoice =
                Invoice.builder()
                        .repairOrder(repairOrder)
                        .invoiceDate(LocalDateTime.now())
                        .serviceAmount(serviceAmount)
                        .partAmount(partAmount)
                        .totalAmount(totalAmount)
                        .paymentMethod(
                                request.getPaymentMethod())
                        .status(
                                request.getStatus())
                        .build();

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
                .build();
    }
}