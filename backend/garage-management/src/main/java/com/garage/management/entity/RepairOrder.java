package com.garage.management.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "repair_orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RepairOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Xe sửa chữa
    @ManyToOne
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    // Nhân viên phụ trách
    @ManyToOne
    @JoinColumn(name = "staff_id")
    private User staff;

    private LocalDateTime createdDate;

    private LocalDateTime expectedDate;

    private String status;

    @Column(columnDefinition = "TEXT")
    private String note;
}