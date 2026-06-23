package com.garage.management.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class RepairServiceRequest {

    private Long categoryId;

    private String serviceName;

    private BigDecimal price;

    private String description;
}