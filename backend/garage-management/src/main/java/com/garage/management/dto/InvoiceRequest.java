package com.garage.management.dto;

import lombok.Data;

@Data
public class InvoiceRequest {

    private Long repairOrderId;

    private String paymentMethod;

    private String status;

    private String discountCode;
}