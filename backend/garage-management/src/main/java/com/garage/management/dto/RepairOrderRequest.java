package com.garage.management.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RepairOrderRequest {

    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;

    @NotNull(message = "Staff ID is required")
    private Long staffId;

    private LocalDateTime createdDate;

    private LocalDateTime expectedDate;

    @NotBlank(message = "Status is required")
    private String status;

    private String note;
}