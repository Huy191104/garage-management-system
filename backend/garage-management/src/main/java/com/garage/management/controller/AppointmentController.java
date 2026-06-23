package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {


    private final AppointmentService appointmentService;



    // CREATE
    @PostMapping
    public ApiResponse<AppointmentResponse> create(
            @RequestBody AppointmentRequest request) {


        return ApiResponse.<AppointmentResponse>builder()

                .success(true)

                .message("Create appointment successfully")

                .data(
                        appointmentService.create(request)
                )

                .build();

    }





    // GET ALL
    @GetMapping
    public ApiResponse<List<AppointmentResponse>> getAll() {


        return ApiResponse.<List<AppointmentResponse>>builder()

                .success(true)

                .message("Get appointments successfully")

                .data(
                        appointmentService.getAll()
                )

                .build();

    }





    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<AppointmentResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<AppointmentResponse>builder()

                .success(true)

                .message("Get appointment successfully")

                .data(
                        appointmentService.getById(id)
                )

                .build();

    }





    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<AppointmentResponse> update(
            @PathVariable Long id,
            @RequestBody AppointmentRequest request) {


        return ApiResponse.<AppointmentResponse>builder()

                .success(true)

                .message("Update appointment successfully")

                .data(
                        appointmentService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        appointmentService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete appointment successfully")

                .data(null)

                .build();

    }

}