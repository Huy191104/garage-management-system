package com.garage.management.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "parts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Part {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String partName;

    @Column(nullable = false)
    private String unit;

    private Integer quantity;

    @Column(precision = 18, scale = 2, nullable = false)
    private BigDecimal importPrice;

    @Column(precision = 18, scale = 2, nullable = false)
    private BigDecimal salePrice;

    private String image;

    private Boolean status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_brand_id")
    private VehicleBrand vehicleBrand;
}