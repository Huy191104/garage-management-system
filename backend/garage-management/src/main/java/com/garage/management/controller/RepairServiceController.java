package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.RepairServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
public class RepairServiceController {



    private final RepairServiceService repairServiceService;



    // CREATE
    @PostMapping
    public ApiResponse<RepairServiceResponse> create(
            @RequestBody RepairServiceRequest request) {


        return ApiResponse.<RepairServiceResponse>builder()

                .success(true)

                .message("Create service successfully")

                .data(
                        repairServiceService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<RepairServiceResponse>> getAll() {


        return ApiResponse.<List<RepairServiceResponse>>builder()

                .success(true)

                .message("Get services successfully")

                .data(
                        repairServiceService.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<RepairServiceResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<RepairServiceResponse>builder()

                .success(true)

                .message("Get service successfully")

                .data(
                        repairServiceService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<RepairServiceResponse> update(
            @PathVariable Long id,
            @RequestBody RepairServiceRequest request) {


        return ApiResponse.<RepairServiceResponse>builder()

                .success(true)

                .message("Update service successfully")

                .data(
                        repairServiceService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        repairServiceService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete service successfully")

                .data(null)

                .build();

    }

}