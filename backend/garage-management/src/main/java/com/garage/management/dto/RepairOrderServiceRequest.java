package com.garage.management.dto;

import lombok.Data;

@Data
public class RepairOrderServiceRequest {

    private Long repairOrderId;

    private Long serviceId;

    private Integer quantity;
}