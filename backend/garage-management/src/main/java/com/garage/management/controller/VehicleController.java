package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.VehicleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;



@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {



    private final VehicleService vehicleService;



    // CREATE
    @PostMapping
    public ApiResponse<VehicleResponse> create(
            @RequestBody VehicleRequest request) {


        return ApiResponse.<VehicleResponse>builder()

                .success(true)

                .message("Create vehicle successfully")

                .data(
                        vehicleService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<VehicleResponse>> getAll() {


        return ApiResponse.<List<VehicleResponse>>builder()

                .success(true)

                .message("Get vehicles successfully")

                .data(
                        vehicleService.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<VehicleResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<VehicleResponse>builder()

                .success(true)

                .message("Get vehicle successfully")

                .data(
                        vehicleService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<VehicleResponse> update(
            @PathVariable Long id,
            @RequestBody VehicleRequest request) {


        return ApiResponse.<VehicleResponse>builder()

                .success(true)

                .message("Update vehicle successfully")

                .data(
                        vehicleService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        vehicleService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete vehicle successfully")

                .data(null)

                .build();

    }

}