package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {


    private final CustomerService customerService;



    @PostMapping
    public ApiResponse<CustomerResponse> create(
            @Valid @RequestBody CustomerRequest request) {


        return ApiResponse.<CustomerResponse>builder()

                .success(true)

                .message("Create customer successfully")

                .data(
                        customerService.create(request)
                )

                .build();

    }




    @GetMapping
    public ApiResponse<List<CustomerResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {


        return ApiResponse.<List<CustomerResponse>>builder()

                .success(true)

                .message("Get customers successfully")

                .data(
                        customerService.getAll(keyword, page, size)
                )

                .build();

    }





    @GetMapping("/{id}")
    public ApiResponse<CustomerResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<CustomerResponse>builder()

                .success(true)

                .message("Get customer successfully")

                .data(
                        customerService.getById(id)
                )

                .build();

    }





    @PutMapping("/{id}")
    public ApiResponse<CustomerResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody CustomerRequest request) {


        return ApiResponse.<CustomerResponse>builder()

                .success(true)

                .message("Update customer successfully")

                .data(
                        customerService.update(id, request)
                )

                .build();

    }





    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        customerService.delete(id);


        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete customer successfully")

                .data(null)

                .build();

    }

}