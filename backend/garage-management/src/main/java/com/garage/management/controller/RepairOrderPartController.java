package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.RepairOrderPartService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/repair-order-parts")
@RequiredArgsConstructor
public class RepairOrderPartController {


    private final RepairOrderPartService service;



    // CREATE
    @PostMapping
    public ApiResponse<RepairOrderPartResponse> create(
            @RequestBody RepairOrderPartRequest request) {


        return ApiResponse.<RepairOrderPartResponse>builder()

                .success(true)

                .message("Create repair order part successfully")

                .data(
                        service.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<RepairOrderPartResponse>> getAll() {


        return ApiResponse.<List<RepairOrderPartResponse>>builder()

                .success(true)

                .message("Get repair order parts successfully")

                .data(
                        service.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<RepairOrderPartResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<RepairOrderPartResponse>builder()

                .success(true)

                .message("Get repair order part successfully")

                .data(
                        service.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<RepairOrderPartResponse> update(
            @PathVariable Long id,
            @RequestBody RepairOrderPartRequest request) {


        return ApiResponse.<RepairOrderPartResponse>builder()

                .success(true)

                .message("Update repair order part successfully")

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

                .message("Delete repair order part successfully")

                .data(null)

                .build();

    }

}