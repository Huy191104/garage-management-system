package com.garage.management.service;

import com.garage.management.dto.*;
import com.garage.management.entity.VehicleBrand;
import com.garage.management.repository.VehicleBrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleBrandService {

    private final VehicleBrandRepository vehicleBrandRepository;

    // CREATE
    public VehicleBrandResponse create(VehicleBrandRequest request) {

        if(vehicleBrandRepository.existsByName(request.getName())){
            throw new RuntimeException("Brand already exists");
        }

        VehicleBrand brand = VehicleBrand.builder()
                .name(request.getName())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .build();

        brand = vehicleBrandRepository.save(brand);

        return mapToResponse(brand);
    }

    // GET ALL
    public List<VehicleBrandResponse> getAll() {

        return vehicleBrandRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public VehicleBrandResponse getById(Long id) {

        VehicleBrand brand = vehicleBrandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Brand not found"));

        return mapToResponse(brand);
    }

    // UPDATE
    public VehicleBrandResponse update(Long id,
                                       VehicleBrandRequest request) {

        VehicleBrand brand = vehicleBrandRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Brand not found"));

        brand.setName(request.getName());
        brand.setDescription(request.getDescription());
        brand.setImageUrl(request.getImageUrl());

        vehicleBrandRepository.save(brand);

        return mapToResponse(brand);
    }

    // DELETE
    public void delete(Long id) {

        if(!vehicleBrandRepository.existsById(id)){
            throw new RuntimeException("Brand not found");
        }

        vehicleBrandRepository.deleteById(id);
    }

    // MAPPER
    private VehicleBrandResponse mapToResponse(VehicleBrand brand){

        return VehicleBrandResponse.builder()
                .id(brand.getId())
                .name(brand.getName())
                .description(brand.getDescription())
                .imageUrl(brand.getImageUrl())
                .build();
    }
}