package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.ServiceCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/service-categories")
@RequiredArgsConstructor
public class ServiceCategoryController {



    private final ServiceCategoryService serviceCategoryService;



    // CREATE
    @PostMapping
    public ApiResponse<ServiceCategoryResponse> create(
            @RequestBody ServiceCategoryRequest request) {


        return ApiResponse.<ServiceCategoryResponse>builder()

                .success(true)

                .message("Create service category successfully")

                .data(
                        serviceCategoryService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<ServiceCategoryResponse>> getAll() {


        return ApiResponse.<List<ServiceCategoryResponse>>builder()

                .success(true)

                .message("Get service categories successfully")

                .data(
                        serviceCategoryService.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<ServiceCategoryResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<ServiceCategoryResponse>builder()

                .success(true)

                .message("Get service category successfully")

                .data(
                        serviceCategoryService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<ServiceCategoryResponse> update(
            @PathVariable Long id,
            @RequestBody ServiceCategoryRequest request) {


        return ApiResponse.<ServiceCategoryResponse>builder()

                .success(true)

                .message("Update service category successfully")

                .data(
                        serviceCategoryService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        serviceCategoryService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete service category successfully")

                .data(null)

                .build();

    }

}