package com.garage.management.controller;


import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.PartRequest;
import com.garage.management.dto.PartResponse;
import com.garage.management.service.PartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/parts")
@RequiredArgsConstructor
public class PartController {


    private final PartService partService;



    // CREATE
    @PostMapping
    public ApiResponse<PartResponse> create(
            @Valid @RequestBody PartRequest request) {


        return ApiResponse.<PartResponse>builder()

                .success(true)

                .message("Create part successfully")

                .data(
                        partService.create(request)
                )

                .build();
    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<PartResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {


        return ApiResponse.<List<PartResponse>>builder()

                .success(true)

                .message("Get parts successfully")

                .data(
                        partService.getAll(keyword, page, size)
                )

                .build();
    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<PartResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<PartResponse>builder()

                .success(true)

                .message("Get part successfully")

                .data(
                        partService.getById(id)
                )

                .build();
    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<PartResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody PartRequest request) {


        return ApiResponse.<PartResponse>builder()

                .success(true)

                .message("Update part successfully")

                .data(
                        partService.update(id, request)
                )

                .build();
    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        partService.delete(id);


        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete part successfully")

                .data(null)

                .build();
    }

}