package com.garage.management.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UserRequest {

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Username is required")
    private String username;

    private String password;

    @Email(message = "Email is invalid")
    @NotBlank(message = "Email is required")
    private String email;

    private Long roleId;

    private String phone;

    private String address;
}