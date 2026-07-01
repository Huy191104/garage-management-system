package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AppointmentResponse {

    private Long id;

    private String licensePlate;

    private Long vehicleId;

    private String customerName;

    private String phone;

    private LocalDateTime appointmentDate;

    private String serviceRequest;

    private String status;

    private String note;
}