package com.garage.management.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AppointmentRequest {

    private Long vehicleId;

    private LocalDateTime appointmentDate;

    private String customerName;

    private String phone;

    private String serviceRequest;

    private String status;

    private String note;
}