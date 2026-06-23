package com.garage.management.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "appointments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    private LocalDateTime appointmentDate;

    private String customerName;

    private String phone;

    @Column(columnDefinition = "TEXT")
    private String serviceRequest;

    private String status;

    @Column(columnDefinition = "TEXT")
    private String note;
}