package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VehicleResponse {

    private Long id;
    private String licensePlate;
    private String brandName;
    private String model;
    private Integer year;
    private String customerName;
    private Long brandId;
    private Long customerId;
}