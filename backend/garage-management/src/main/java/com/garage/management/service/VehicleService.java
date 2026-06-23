package com.garage.management.service;

import com.garage.management.dto.VehicleRequest;
import com.garage.management.dto.VehicleResponse;
import com.garage.management.entity.Customer;
import com.garage.management.entity.Vehicle;
import com.garage.management.entity.VehicleBrand;
import com.garage.management.repository.CustomerRepository;
import com.garage.management.repository.VehicleBrandRepository;
import com.garage.management.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final CustomerRepository customerRepository;
    private final VehicleBrandRepository vehicleBrandRepository;

    // CREATE
    public VehicleResponse create(VehicleRequest request) {

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        VehicleBrand brand = vehicleBrandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found"));

        Vehicle vehicle = Vehicle.builder()
                .licensePlate(request.getLicensePlate())
                .brand(brand)
                .model(request.getModel())
                .year(request.getYear())
                .customer(customer)
                .build();

        vehicle = vehicleRepository.save(vehicle);

        return mapToResponse(vehicle);
    }

    // GET ALL
    public List<VehicleResponse> getAll() {

        return vehicleRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public VehicleResponse getById(Long id) {

        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        return mapToResponse(vehicle);
    }

    // UPDATE
    public VehicleResponse update(Long id, VehicleRequest request) {

        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));

        Customer customer = customerRepository.findById(request.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        VehicleBrand brand = vehicleBrandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found"));

        vehicle.setLicensePlate(request.getLicensePlate());
        vehicle.setBrand(brand);
        vehicle.setModel(request.getModel());
        vehicle.setYear(request.getYear());
        vehicle.setCustomer(customer);

        vehicle = vehicleRepository.save(vehicle);

        return mapToResponse(vehicle);
    }

    // DELETE
    public void delete(Long id) {

        if (!vehicleRepository.existsById(id)) {
            throw new RuntimeException("Vehicle not found");
        }

        vehicleRepository.deleteById(id);
    }

    // MAPPER
    private VehicleResponse mapToResponse(Vehicle vehicle) {

        return VehicleResponse.builder()
                .id(vehicle.getId())
                .licensePlate(vehicle.getLicensePlate())
                .brandName(vehicle.getBrand() != null ? vehicle.getBrand().getName() : null)
                .brandId(vehicle.getBrand() != null ? vehicle.getBrand().getId() : null)
                .model(vehicle.getModel())
                .year(vehicle.getYear())
                .customerName(vehicle.getCustomer() != null ? vehicle.getCustomer().getFullName() : null)
                .customerId(vehicle.getCustomer() != null ? vehicle.getCustomer().getId() : null)
                .build();
    }
}