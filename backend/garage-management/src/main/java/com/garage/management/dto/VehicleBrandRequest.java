package com.garage.management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VehicleBrandRequest {

    @NotBlank(message = "Brand name is required")
    private String name;

    private String description;

    private String imageUrl;
}