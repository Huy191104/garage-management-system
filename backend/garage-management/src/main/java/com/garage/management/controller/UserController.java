package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;



@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {


    private final UserService userService;



    @PostMapping
    public ApiResponse<UserResponse> create(
            @Valid @RequestBody UserRequest request) {


        return ApiResponse.<UserResponse>builder()

                .success(true)

                .message("Create user successfully")

                .data(
                        userService.create(request)
                )

                .build();

    }




    @GetMapping
    public ApiResponse<List<UserResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size) {


        return ApiResponse.<List<UserResponse>>builder()

                .success(true)

                .message("Get users successfully")

                .data(
                        userService.getAll(keyword, page, size)
                )

                .build();

    }





    @GetMapping("/{id}")
    public ApiResponse<UserResponse> getById(
            @PathVariable Long id) {


        return ApiResponse.<UserResponse>builder()

                .success(true)

                .message("Get user successfully")

                .data(
                        userService.getById(id)
                )

                .build();

    }





    @PutMapping("/{id}")
    public ApiResponse<UserResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody UserRequest request) {


        return ApiResponse.<UserResponse>builder()

                .success(true)

                .message("Update user successfully")

                .data(
                        userService.update(id, request)
                )

                .build();

    }





    @PutMapping("/{id}/change-password")
    public ApiResponse<Void> changePassword(
            @PathVariable Long id,
            @RequestBody ChangePasswordRequest request) {
        userService.changePassword(id, request);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Thay đổi mật khẩu thành công")
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @PathVariable Long id) {


        userService.delete(id);



        return ApiResponse.<Void>builder()

                .success(true)

                .message("Delete user successfully")

                .data(null)

                .build();

    }

}