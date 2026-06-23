package com.garage.management.service;

import com.garage.management.dto.RepairServiceRequest;
import com.garage.management.dto.RepairServiceResponse;
import com.garage.management.entity.RepairService;
import com.garage.management.entity.ServiceCategory;
import com.garage.management.repository.RepairServiceRepository;
import com.garage.management.repository.ServiceCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RepairServiceService {

    private final RepairServiceRepository repairServiceRepository;
    private final ServiceCategoryRepository serviceCategoryRepository;

    // CREATE
    public RepairServiceResponse create(RepairServiceRequest request) {

        ServiceCategory category = serviceCategoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() ->
                        new RuntimeException("Category not found"));

        RepairService service = RepairService.builder()
                .serviceName(request.getServiceName())
                .price(request.getPrice())
                .description(request.getDescription())
                .category(category)
                .build();

        service = repairServiceRepository.save(service);

        return mapToResponse(service);
    }

    // GET ALL
    public List<RepairServiceResponse> getAll() {

        return repairServiceRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public RepairServiceResponse getById(Long id) {

        RepairService service = repairServiceRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Service not found"));

        return mapToResponse(service);
    }

    // UPDATE
    public RepairServiceResponse update(Long id,
                                        RepairServiceRequest request) {

        RepairService service = repairServiceRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Service not found"));

        ServiceCategory category = serviceCategoryRepository
                .findById(request.getCategoryId())
                .orElseThrow(() ->
                        new RuntimeException("Category not found"));

        service.setServiceName(request.getServiceName());
        service.setPrice(request.getPrice());
        service.setDescription(request.getDescription());
        service.setCategory(category);

        service = repairServiceRepository.save(service);

        return mapToResponse(service);
    }

    // DELETE
    public void delete(Long id) {

        if (!repairServiceRepository.existsById(id)) {
            throw new RuntimeException("Service not found");
        }

        repairServiceRepository.deleteById(id);
    }

    // MAPPER
    private RepairServiceResponse mapToResponse(RepairService service) {

        return RepairServiceResponse.builder()
                .id(service.getId())
                .serviceName(service.getServiceName())
                .price(service.getPrice())
                .description(service.getDescription())
                .categoryName(service.getCategory() != null ? service.getCategory().getName() : null)
                .categoryId(service.getCategory() != null ? service.getCategory().getId() : null)
                .build();
    }
}