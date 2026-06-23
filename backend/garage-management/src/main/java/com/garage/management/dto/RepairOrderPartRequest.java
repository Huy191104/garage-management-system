package com.garage.management.dto;

import lombok.Data;

@Data
public class RepairOrderPartRequest {

    private Long repairOrderId;

    private Long partId;

    private Integer quantity;
}