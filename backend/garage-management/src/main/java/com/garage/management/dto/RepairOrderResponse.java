package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class RepairOrderResponse {

    private Long id;

    private String licensePlate;

    private String staffName;

    private LocalDateTime createdDate;

    private LocalDateTime expectedDate;

    private String status;

    private String note;

    private Long vehicleId;

    private Long staffId;

    private String brandName;

    private String model;

    private String customerName;

    private String customerPhone;
}