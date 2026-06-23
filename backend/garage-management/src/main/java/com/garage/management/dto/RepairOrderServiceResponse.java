package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class RepairOrderServiceResponse {

    private Long id;

    private Long repairOrderId;

    private String serviceName;

    private Integer quantity;

    private BigDecimal unitPrice;

    private BigDecimal totalPrice;
}