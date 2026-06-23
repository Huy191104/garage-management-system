package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class RepairServiceResponse {

    private Long id;

    private String serviceName;

    private BigDecimal price;

    private String description;

    private String categoryName;

    private Long categoryId;
}