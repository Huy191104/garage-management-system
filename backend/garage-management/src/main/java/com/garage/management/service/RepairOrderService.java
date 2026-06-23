package com.garage.management.service;

import com.garage.management.dto.RepairOrderRequest;
import com.garage.management.dto.RepairOrderResponse;
import com.garage.management.entity.RepairOrder;
import com.garage.management.entity.User;
import com.garage.management.entity.Vehicle;
import com.garage.management.repository.RepairOrderRepository;
import com.garage.management.repository.UserRepository;
import com.garage.management.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RepairOrderService {

    private final RepairOrderRepository repairOrderRepository;
    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;

    // CREATE
    public RepairOrderResponse create(
            RepairOrderRequest request) {

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() ->
                        new RuntimeException("Vehicle not found"));

        User staff = userRepository.findById(request.getStaffId())
                .orElseThrow(() ->
                        new RuntimeException("Staff not found"));

        if (staff.getRole() == null) {
            throw new RuntimeException("User has no role assigned");
        }

        if (!staff.getRole().getName().equals("TECHNICIAN")) {
            throw new RuntimeException(
                    "Assigned user must be a technician");
        }

        RepairOrder repairOrder = RepairOrder.builder()
                .vehicle(vehicle)
                .staff(staff)
                .createdDate(request.getCreatedDate())
                .expectedDate(request.getExpectedDate())
                .status(request.getStatus())
                .note(request.getNote())
                .build();

        repairOrder = repairOrderRepository.save(repairOrder);

        return mapToResponse(repairOrder);
    }

    // GET ALL
    public List<RepairOrderResponse> getAll(String keyword, Integer page, Integer size) {
        if (page == null || size == null) {
            List<RepairOrder> list;
            if (keyword != null && !keyword.trim().isEmpty()) {
                list = repairOrderRepository.searchAllByKeyword(keyword);
            } else {
                list = repairOrderRepository.findAll();
            }
            return list.stream().map(this::mapToResponse).toList();
        }

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        org.springframework.data.domain.Page<RepairOrder> orderPage;
        if (keyword != null && !keyword.trim().isEmpty()) {
            orderPage = repairOrderRepository.search(keyword, pageable);
        } else {
            orderPage = repairOrderRepository.findAll(pageable);
        }
        return orderPage.getContent().stream().map(this::mapToResponse).toList();
    }

    // GET BY ID
    public RepairOrderResponse getById(Long id) {

        RepairOrder repairOrder = repairOrderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Repair order not found"));

        return mapToResponse(repairOrder);
    }

    // UPDATE
    public RepairOrderResponse update(
            Long id,
            RepairOrderRequest request) {

        RepairOrder repairOrder = repairOrderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Repair order not found"));

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() ->
                        new RuntimeException("Vehicle not found"));

        User staff = userRepository.findById(request.getStaffId())
                .orElseThrow(() ->
                        new RuntimeException("Staff not found"));

        if (staff.getRole() == null) {
            throw new RuntimeException("User has no role assigned");
        }

        if (!staff.getRole().getName().equals("TECHNICIAN")) {
            throw new RuntimeException(
                    "Assigned user must be a technician");
        }

        repairOrder.setVehicle(vehicle);
        repairOrder.setStaff(staff);
        repairOrder.setCreatedDate(request.getCreatedDate());
        repairOrder.setExpectedDate(request.getExpectedDate());
        repairOrder.setStatus(request.getStatus());
        repairOrder.setNote(request.getNote());

        repairOrder = repairOrderRepository.save(repairOrder);

        return mapToResponse(repairOrder);
    }

    // DELETE
    public void delete(Long id) {

        if (!repairOrderRepository.existsById(id)) {
            throw new RuntimeException("Repair order not found");
        }

        repairOrderRepository.deleteById(id);
    }

    private RepairOrderResponse mapToResponse(
            RepairOrder repairOrder) {

        return RepairOrderResponse.builder()
                .id(repairOrder.getId())
                .licensePlate(
                        repairOrder.getVehicle().getLicensePlate())
                .staffName(
                        repairOrder.getStaff().getFullName())
                .createdDate(repairOrder.getCreatedDate())
                .expectedDate(repairOrder.getExpectedDate())
                .status(repairOrder.getStatus())
                .note(repairOrder.getNote())
                .vehicleId(
                        repairOrder.getVehicle().getId()
                )
                .staffId(
                        repairOrder.getStaff().getId()
                )
                .build();
    }
}