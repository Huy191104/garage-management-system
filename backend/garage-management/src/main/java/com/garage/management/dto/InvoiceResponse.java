package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class InvoiceResponse {

    private Long id;

    private Long repairOrderId;

    private LocalDateTime invoiceDate;

    private BigDecimal serviceAmount;

    private BigDecimal partAmount;

    private BigDecimal totalAmount;

    private String paymentMethod;

    private String status;

    private String discountCode;

    private BigDecimal discountAmount;
}