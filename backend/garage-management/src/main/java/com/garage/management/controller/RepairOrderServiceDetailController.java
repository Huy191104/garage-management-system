package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.RepairOrderServiceDetailService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/repair-order-services")
@RequiredArgsConstructor
public class RepairOrderServiceDetailController {


    private final RepairOrderServiceDetailService service;



    // CREATE
    @PostMapping
    public ApiResponse<RepairOrderServiceResponse> create(
            @RequestBody RepairOrderServiceRequest request) {


        return ApiResponse.<RepairOrderServiceResponse>builder()

                .success(true)

                .message("Create repair order service successfully")

                .data(
                        service.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<RepairOrderServiceResponse>> getAll() {


        return ApiResponse.<List<RepairOrderServiceResponse>>builder()

                .success(true)

                .message("Get repair order services successfully")

                .data(
                        service.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<RepairOrderServiceResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<RepairOrderServiceResponse>builder()

                .success(true)

                .message("Get repair order service successfully")

                .data(
                        service.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<RepairOrderServiceResponse> update(
            @PathVariable Long id,
            @RequestBody RepairOrderServiceRequest request) {


        return ApiResponse.<RepairOrderServiceResponse>builder()

                .success(true)

                .message("Update repair order service successfully")

                .data(
                        service.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        service.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete repair order service successfully")

                .data(null)

                .build();

    }

}