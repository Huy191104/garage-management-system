package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.RepairOrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/repair-orders")
@RequiredArgsConstructor
public class RepairOrderController {


    private final RepairOrderService repairOrderService;



    // CREATE
    @PostMapping
    public ApiResponse<RepairOrderResponse> create(
            @Valid @RequestBody RepairOrderRequest request) {


        return ApiResponse.<RepairOrderResponse>builder()

                .success(true)

                .message("Create repair order successfully")

                .data(
                        repairOrderService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<RepairOrderResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {


        return ApiResponse.<List<RepairOrderResponse>>builder()

                .success(true)

                .message("Get repair orders successfully")

                .data(
                        repairOrderService.getAll(keyword, page, size)
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<RepairOrderResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<RepairOrderResponse>builder()

                .success(true)

                .message("Get repair order successfully")

                .data(
                        repairOrderService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<RepairOrderResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody RepairOrderRequest request) {


        return ApiResponse.<RepairOrderResponse>builder()

                .success(true)

                .message("Update repair order successfully")

                .data(
                        repairOrderService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        repairOrderService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete repair order successfully")

                .data(null)

                .build();

    }

    // SEND CREATED EMAIL
    @PostMapping("/{id}/send-created-email")
    public ApiResponse<Void> sendCreatedEmail(
            @PathVariable Long id) {

        repairOrderService.sendCreatedEmail(id);

        return ApiResponse.<Void>builder()
                .success(true)
                .message("Sent repair order created email successfully")
                .data(null)
                .build();
    }
}