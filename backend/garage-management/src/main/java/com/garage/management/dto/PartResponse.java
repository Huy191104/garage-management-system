package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class PartResponse {

    private Long id;

    private String partName;

    private String unit;

    private Integer quantity;

    private BigDecimal importPrice;

    private BigDecimal salePrice;

    private String image;

    private Boolean status;

    private Long vehicleBrandId;

    private String vehicleBrandName;
}