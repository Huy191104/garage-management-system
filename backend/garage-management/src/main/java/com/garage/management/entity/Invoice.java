package com.garage.management.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "repair_order_id", unique = true)
    private RepairOrder repairOrder;

    private LocalDateTime invoiceDate;

    @Column(precision = 18, scale = 2)
    private BigDecimal serviceAmount;

    @Column(precision = 18, scale = 2)
    private BigDecimal partAmount;

    @Column(precision = 18, scale = 2)
    private BigDecimal totalAmount;

    private String paymentMethod;

    private String status;

    @Column(name = "discount_code", length = 50)
    private String discountCode;

    @Column(name = "discount_amount", precision = 18, scale = 2)
    private BigDecimal discountAmount;
}