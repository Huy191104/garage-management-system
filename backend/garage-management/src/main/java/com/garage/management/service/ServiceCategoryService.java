package com.garage.management.service;

import com.garage.management.dto.*;
import com.garage.management.entity.ServiceCategory;
import com.garage.management.repository.ServiceCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ServiceCategoryService {

    private final ServiceCategoryRepository serviceCategoryRepository;

    // CREATE
    public ServiceCategoryResponse create(ServiceCategoryRequest request) {

        if (serviceCategoryRepository.existsByName(request.getName())) {
            throw new RuntimeException("Category already exists");
        }

        ServiceCategory category = ServiceCategory.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();

        category = serviceCategoryRepository.save(category);

        return mapToResponse(category);
    }

    // GET ALL
    public List<ServiceCategoryResponse> getAll() {

        return serviceCategoryRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public ServiceCategoryResponse getById(Long id) {

        ServiceCategory category = serviceCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        return mapToResponse(category);
    }

    // UPDATE
    public ServiceCategoryResponse update(Long id,
                                          ServiceCategoryRequest request) {

        ServiceCategory category = serviceCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        category.setName(request.getName());
        category.setDescription(request.getDescription());

        category = serviceCategoryRepository.save(category);

        return mapToResponse(category);
    }

    // DELETE
    public void delete(Long id) {

        if (!serviceCategoryRepository.existsById(id)) {
            throw new RuntimeException("Category not found");
        }

        serviceCategoryRepository.deleteById(id);
    }

    private ServiceCategoryResponse mapToResponse(
            ServiceCategory category) {

        return ServiceCategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .build();
    }
}