package com.garage.management.service;

import com.garage.management.dto.PartRequest;
import com.garage.management.dto.PartResponse;
import com.garage.management.entity.Part;
import com.garage.management.entity.VehicleBrand;
import com.garage.management.repository.PartRepository;
import com.garage.management.repository.VehicleBrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PartService {

    private final PartRepository partRepository;
    private final VehicleBrandRepository vehicleBrandRepository;

    // CREATE
    public PartResponse create(PartRequest request) {

        VehicleBrand vehicleBrand = null;
        if (request.getVehicleBrandId() != null) {
            vehicleBrand = vehicleBrandRepository.findById(request.getVehicleBrandId())
                    .orElseThrow(() -> new RuntimeException("Vehicle Brand not found"));
        }

        Part part = Part.builder()
                .partName(request.getPartName())
                .unit(request.getUnit())
                .quantity(request.getQuantity())
                .importPrice(request.getImportPrice())
                .salePrice(request.getSalePrice())
                .image(request.getImage())
                .status(request.getStatus())
                .vehicleBrand(vehicleBrand)
                .build();

        part = partRepository.save(part);

        return mapToResponse(part);
    }

    // GET ALL
    public List<PartResponse> getAll(String keyword, Integer page, Integer size) {
        if (page == null || size == null) {
            List<Part> list;
            if (keyword != null && !keyword.trim().isEmpty()) {
                list = partRepository.searchAllByKeyword(keyword);
            } else {
                list = partRepository.findAll();
            }
            return list.stream().map(this::mapToResponse).toList();
        }

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        org.springframework.data.domain.Page<Part> partPage;
        if (keyword != null && !keyword.trim().isEmpty()) {
            partPage = partRepository.search(keyword, pageable);
        } else {
            partPage = partRepository.findAll(pageable);
        }
        return partPage.getContent().stream().map(this::mapToResponse).toList();
    }

    // GET BY ID
    public PartResponse getById(Long id) {

        Part part = partRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Part not found"));

        return mapToResponse(part);
    }

    // UPDATE
    public PartResponse update(Long id, PartRequest request) {

        Part part = partRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Part not found"));

        VehicleBrand vehicleBrand = null;
        if (request.getVehicleBrandId() != null) {
            vehicleBrand = vehicleBrandRepository.findById(request.getVehicleBrandId())
                    .orElseThrow(() -> new RuntimeException("Vehicle Brand not found"));
        }

        part.setPartName(request.getPartName());
        part.setUnit(request.getUnit());
        part.setQuantity(request.getQuantity());
        part.setImportPrice(request.getImportPrice());
        part.setSalePrice(request.getSalePrice());
        part.setImage(request.getImage());
        part.setStatus(request.getStatus());
        part.setVehicleBrand(vehicleBrand);

        part = partRepository.save(part);

        return mapToResponse(part);
    }

    // DELETE
    public void delete(Long id) {

        if (!partRepository.existsById(id)) {
            throw new RuntimeException("Part not found");
        }

        partRepository.deleteById(id);
    }

    // MAPPER
    private PartResponse mapToResponse(Part part) {
        Long vehicleBrandId = null;
        String vehicleBrandName = null;
        if (part.getVehicleBrand() != null) {
            vehicleBrandId = part.getVehicleBrand().getId();
            vehicleBrandName = part.getVehicleBrand().getName();
        }

        return PartResponse.builder()
                .id(part.getId())
                .partName(part.getPartName())
                .unit(part.getUnit())
                .quantity(part.getQuantity())
                .importPrice(part.getImportPrice())
                .salePrice(part.getSalePrice())
                .image(part.getImage())
                .status(part.getStatus())
                .vehicleBrandId(vehicleBrandId)
                .vehicleBrandName(vehicleBrandName)
                .build();
    }
}