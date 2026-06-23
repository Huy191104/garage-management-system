package com.garage.management.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vehicles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String licensePlate; // biển số

    @ManyToOne
    @JoinColumn(name = "brand_id")
    private VehicleBrand brand; // hãng xe

    private String model; // dòng xe

    private Integer year; // năm sản xuất

    @ManyToOne
    @JoinColumn(name = "customer_id")
    private Customer customer;
}