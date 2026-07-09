package com.garage.management.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PartRequest {

    @NotBlank(message = "Part name is required")
    private String partName;

    @NotBlank(message = "Unit is required")
    private String unit;

    @NotNull(message = "Quantity is required")
    @Min(value = 0, message = "Quantity cannot be negative")
    private Integer quantity;

    @NotNull(message = "Import price is required")
    @Min(value = 0, message = "Import price cannot be negative")
    private BigDecimal importPrice;

    @NotNull(message = "Sale price is required")
    @Min(value = 0, message = "Sale price cannot be negative")
    private BigDecimal salePrice;

    private String image;

    private Boolean status;

    private Long vehicleBrandId;
}