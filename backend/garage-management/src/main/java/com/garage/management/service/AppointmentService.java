package com.garage.management.service;

import com.garage.management.dto.AppointmentRequest;
import com.garage.management.dto.AppointmentResponse;
import com.garage.management.entity.Appointment;
import com.garage.management.entity.Vehicle;
import com.garage.management.repository.AppointmentRepository;
import com.garage.management.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final VehicleRepository vehicleRepository;

    // CREATE
    public AppointmentResponse create(AppointmentRequest request) {

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() ->
                        new RuntimeException("Vehicle not found"));

        Appointment appointment = Appointment.builder()
                .vehicle(vehicle)
                .appointmentDate(request.getAppointmentDate())
                .customerName(request.getCustomerName())
                .phone(request.getPhone())
                .serviceRequest(request.getServiceRequest())
                .status(request.getStatus())
                .note(request.getNote())
                .build();

        appointment = appointmentRepository.save(appointment);

        return mapToResponse(appointment);
    }

    // GET ALL
    public List<AppointmentResponse> getAll() {

        return appointmentRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public AppointmentResponse getById(Long id) {

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Appointment not found"));

        return mapToResponse(appointment);
    }

    // UPDATE
    public AppointmentResponse update(Long id,
                                      AppointmentRequest request) {

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Appointment not found"));

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() ->
                        new RuntimeException("Vehicle not found"));

        appointment.setVehicle(vehicle);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setCustomerName(request.getCustomerName());
        appointment.setPhone(request.getPhone());
        appointment.setServiceRequest(request.getServiceRequest());
        appointment.setStatus(request.getStatus());
        appointment.setNote(request.getNote());

        appointment = appointmentRepository.save(appointment);

        return mapToResponse(appointment);
    }

    // DELETE
    public void delete(Long id) {

        if (!appointmentRepository.existsById(id)) {
            throw new RuntimeException("Appointment not found");
        }

        appointmentRepository.deleteById(id);
    }

    private AppointmentResponse mapToResponse(Appointment appointment) {

        return AppointmentResponse.builder()
                .id(appointment.getId())
                .licensePlate(appointment.getVehicle().getLicensePlate())
                .vehicleId(appointment.getVehicle().getId())
                .customerName(appointment.getCustomerName())
                .phone(appointment.getPhone())
                .appointmentDate(appointment.getAppointmentDate())
                .serviceRequest(appointment.getServiceRequest())
                .status(appointment.getStatus())
                .note(appointment.getNote())
                .build();
    }
}