package com.garage.management.service;

import com.garage.management.dto.*;
import com.garage.management.entity.*;
import com.garage.management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RepairOrderServiceDetailService {

    private final RepairOrderRepository repairOrderRepository;
    private final RepairServiceRepository repairServiceRepository;
    private final RepairOrderServiceDetailRepository detailRepository;

    // CREATE
    public RepairOrderServiceResponse create(
            RepairOrderServiceRequest request) {

        RepairOrder repairOrder =
                repairOrderRepository.findById(
                                request.getRepairOrderId())
                        .orElseThrow(() ->
                                new RuntimeException("Repair order not found"));

        RepairService service =
                repairServiceRepository.findById(
                                request.getServiceId())
                        .orElseThrow(() ->
                                new RuntimeException("Service not found"));

        BigDecimal unitPrice = service.getPrice();

        BigDecimal totalPrice =
                unitPrice.multiply(
                        BigDecimal.valueOf(
                                request.getQuantity()));

        RepairOrderServiceDetail detail =
                RepairOrderServiceDetail.builder()
                        .repairOrder(repairOrder)
                        .service(service)
                        .quantity(request.getQuantity())
                        .unitPrice(unitPrice)
                        .totalPrice(totalPrice)
                        .build();

        detail = detailRepository.save(detail);

        return mapToResponse(detail);
    }

    // GET ALL
    public List<RepairOrderServiceResponse> getAll() {

        return detailRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public RepairOrderServiceResponse getById(Long id) {

        RepairOrderServiceDetail detail =
                detailRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Detail not found"));

        return mapToResponse(detail);
    }

    // UPDATE
    public RepairOrderServiceResponse update(
            Long id,
            RepairOrderServiceRequest request) {

        RepairOrderServiceDetail detail =
                detailRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Detail not found"));

        RepairOrder repairOrder =
                repairOrderRepository.findById(
                                request.getRepairOrderId())
                        .orElseThrow(() ->
                                new RuntimeException("Repair order not found"));

        RepairService service =
                repairServiceRepository.findById(
                                request.getServiceId())
                        .orElseThrow(() ->
                                new RuntimeException("Service not found"));

        BigDecimal unitPrice = service.getPrice();

        BigDecimal totalPrice =
                unitPrice.multiply(
                        BigDecimal.valueOf(
                                request.getQuantity()));

        detail.setRepairOrder(repairOrder);
        detail.setService(service);
        detail.setQuantity(request.getQuantity());
        detail.setUnitPrice(unitPrice);
        detail.setTotalPrice(totalPrice);

        detail = detailRepository.save(detail);

        return mapToResponse(detail);
    }

    // DELETE
    public void delete(Long id) {

        if (!detailRepository.existsById(id)) {
            throw new RuntimeException("Detail not found");
        }

        detailRepository.deleteById(id);
    }

    private RepairOrderServiceResponse mapToResponse(
            RepairOrderServiceDetail detail) {

        return RepairOrderServiceResponse.builder()
                .id(detail.getId())
                .repairOrderId(
                        detail.getRepairOrder().getId())
                .serviceName(
                        detail.getService().getServiceName())
                .quantity(detail.getQuantity())
                .unitPrice(detail.getUnitPrice())
                .totalPrice(detail.getTotalPrice())
                .build();
    }
}