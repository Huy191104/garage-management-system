package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {


    private final InvoiceService invoiceService;



    // CREATE
    @PostMapping
    public ApiResponse<InvoiceResponse> create(
            @RequestBody InvoiceRequest request) {


        return ApiResponse.<InvoiceResponse>builder()

                .success(true)

                .message("Create invoice successfully")

                .data(
                        invoiceService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<InvoiceResponse>> getAll() {


        return ApiResponse.<List<InvoiceResponse>>builder()

                .success(true)

                .message("Get invoices successfully")

                .data(
                        invoiceService.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<InvoiceResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<InvoiceResponse>builder()

                .success(true)

                .message("Get invoice successfully")

                .data(
                        invoiceService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<InvoiceResponse> update(
            @PathVariable Long id,
            @RequestBody InvoiceRequest request) {


        return ApiResponse.<InvoiceResponse>builder()

                .success(true)

                .message("Update invoice successfully")

                .data(
                        invoiceService.update(id, request)
                )

                .build();

    }



    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        invoiceService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete invoice successfully")

                .data(null)

                .build();

    }

}