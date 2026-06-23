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
public class RepairOrderPartService {

    private final RepairOrderRepository repairOrderRepository;
    private final PartRepository partRepository;
    private final RepairOrderPartRepository repairOrderPartRepository;

    // CREATE
    public RepairOrderPartResponse create(
            RepairOrderPartRequest request) {

        RepairOrder repairOrder =
                repairOrderRepository.findById(
                                request.getRepairOrderId())
                        .orElseThrow(() ->
                                new RuntimeException("Repair order not found"));

        Part part =
                partRepository.findById(
                                request.getPartId())
                        .orElseThrow(() ->
                                new RuntimeException("Part not found"));

        // Kiểm tra tồn kho
        if (part.getQuantity() < request.getQuantity()) {
            throw new RuntimeException(
                    "Not enough stock available");
        }

        BigDecimal unitPrice = part.getSalePrice();

        BigDecimal totalPrice =
                unitPrice.multiply(
                        BigDecimal.valueOf(
                                request.getQuantity()));

        // Trừ kho
        part.setQuantity(
                part.getQuantity() - request.getQuantity());

        partRepository.save(part);

        RepairOrderPart repairOrderPart =
                RepairOrderPart.builder()
                        .repairOrder(repairOrder)
                        .part(part)
                        .quantity(request.getQuantity())
                        .unitPrice(unitPrice)
                        .totalPrice(totalPrice)
                        .build();

        repairOrderPart =
                repairOrderPartRepository.save(repairOrderPart);

        return mapToResponse(repairOrderPart);
    }

    // GET ALL
    public List<RepairOrderPartResponse> getAll() {

        return repairOrderPartRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public RepairOrderPartResponse getById(Long id) {

        RepairOrderPart repairOrderPart =
                repairOrderPartRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Record not found"));

        return mapToResponse(repairOrderPart);
    }

    // UPDATE
    public RepairOrderPartResponse update(
            Long id,
            RepairOrderPartRequest request) {

        RepairOrderPart repairOrderPart =
                repairOrderPartRepository.findById(id)
                        .orElseThrow(() ->
                                new RuntimeException("Record not found"));

        RepairOrder repairOrder =
                repairOrderRepository.findById(
                                request.getRepairOrderId())
                        .orElseThrow(() ->
                                new RuntimeException("Repair order not found"));

        Part part =
                partRepository.findById(
                                request.getPartId())
                        .orElseThrow(() ->
                                new RuntimeException("Part not found"));

        BigDecimal unitPrice = part.getSalePrice();

        BigDecimal totalPrice =
                unitPrice.multiply(
                        BigDecimal.valueOf(
                                request.getQuantity()));

        repairOrderPart.setRepairOrder(repairOrder);
        repairOrderPart.setPart(part);
        repairOrderPart.setQuantity(request.getQuantity());
        repairOrderPart.setUnitPrice(unitPrice);
        repairOrderPart.setTotalPrice(totalPrice);

        repairOrderPart =
                repairOrderPartRepository.save(repairOrderPart);

        return mapToResponse(repairOrderPart);
    }

    // DELETE
    public void delete(Long id) {

        if (!repairOrderPartRepository.existsById(id)) {
            throw new RuntimeException("Record not found");
        }

        repairOrderPartRepository.deleteById(id);
    }

    private RepairOrderPartResponse mapToResponse(
            RepairOrderPart repairOrderPart) {

        return RepairOrderPartResponse.builder()
                .id(repairOrderPart.getId())
                .repairOrderId(
                        repairOrderPart.getRepairOrder().getId())
                .partName(
                        repairOrderPart.getPart().getPartName())
                .quantity(repairOrderPart.getQuantity())
                .unitPrice(repairOrderPart.getUnitPrice())
                .totalPrice(repairOrderPart.getTotalPrice())
                .build();
    }
}