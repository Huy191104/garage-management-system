package com.garage.management.controller;


import com.garage.management.dto.*;
import com.garage.management.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {


    private final UserService userService;



    @PostMapping("/register")
    public ApiResponse<String> register(
            @Valid @RequestBody RegisterRequest request) {


        return ApiResponse.<String>builder()

                .success(true)

                .message("Đăng ký thành công")

                .data(
                        userService.register(request)
                )

                .build();

    }

    @PostMapping("/register-customer")
    public ApiResponse<String> registerCustomer(
            @Valid @RequestBody RegisterCustomerRequest request) {

        return ApiResponse.<String>builder()
                .success(true)
                .message("Đăng ký tài khoản khách hàng thành công")
                .data(userService.registerCustomer(request))
                .build();
    }


    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(
            @RequestBody LoginRequest request) {


        LoginResponse response =
                userService.login(request);



        return ApiResponse.<LoginResponse>builder()

                .success(true)

                .message("Đăng nhập thành công")

                .data(response)

                .build();

    }

}