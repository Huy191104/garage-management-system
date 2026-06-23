package com.garage.management.controller;

import com.garage.management.dto.*;
import com.garage.management.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {


    private final RoleService roleService;

    // CREATE
    @PostMapping
    public ApiResponse<RoleResponse> create(
            @RequestBody RoleRequest request) {


        return ApiResponse.<RoleResponse>builder()

                .success(true)

                .message("Create role successfully")

                .data(
                        roleService.create(request)
                )

                .build();

    }

    // GET ALL
    @GetMapping
    public ApiResponse<List<RoleResponse>> getAll() {


        return ApiResponse.<List<RoleResponse>>builder()

                .success(true)

                .message("Get roles successfully")

                .data(
                        roleService.getAll()
                )

                .build();

    }

    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<RoleResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<RoleResponse>builder()

                .success(true)

                .message("Get role successfully")

                .data(
                        roleService.getById(id)
                )

                .build();

    }

    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<RoleResponse> update(
            @PathVariable Long id,
            @RequestBody RoleRequest request) {


        return ApiResponse.<RoleResponse>builder()

                .success(true)

                .message("Update role successfully")

                .data(
                        roleService.update(id, request)
                )

                .build();

    }





    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        roleService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete role successfully")

                .data(null)

                .build();

    }

}