package com.garage.management.dto;

import lombok.Data;

@Data
public class VehicleRequest {

    private String licensePlate;
    private Long brandId;
    private String model;
    private Integer year;
    private Long customerId;
}