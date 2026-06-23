package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.VehicleBrandService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;



@RestController
@RequestMapping("/api/vehicle-brands")
@RequiredArgsConstructor
public class VehicleBrandController {



    private final VehicleBrandService vehicleBrandService;



    // CREATE
    @PostMapping
    public ApiResponse<VehicleBrandResponse> create(
            @Valid @RequestBody VehicleBrandRequest request) {


        return ApiResponse.<VehicleBrandResponse>builder()

                .success(true)

                .message("Create vehicle brand successfully")

                .data(
                        vehicleBrandService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<VehicleBrandResponse>> getAll() {


        return ApiResponse.<List<VehicleBrandResponse>>builder()

                .success(true)

                .message("Get vehicle brands successfully")

                .data(
                        vehicleBrandService.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<VehicleBrandResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<VehicleBrandResponse>builder()

                .success(true)

                .message("Get vehicle brand successfully")

                .data(
                        vehicleBrandService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<VehicleBrandResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody VehicleBrandRequest request) {


        return ApiResponse.<VehicleBrandResponse>builder()

                .success(true)

                .message("Update vehicle brand successfully")

                .data(
                        vehicleBrandService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        vehicleBrandService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete vehicle brand successfully")

                .data(null)

                .build();

    }

}