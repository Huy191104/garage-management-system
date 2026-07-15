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
    private final EmailService emailService;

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

        // Gửi email xác nhận đặt lịch thành công
        try {
            String email = (vehicle.getCustomer() != null) ? vehicle.getCustomer().getEmail() : null;
            if (email != null && !email.trim().isEmpty()) {
                emailService.sendBookingSuccessEmail(
                        email,
                        appointment.getCustomerName(),
                        appointment.getId(),
                        appointment.getAppointmentDate(),
                        appointment.getServiceRequest()
                );
            }
        } catch (Exception e) {
            System.err.println("Failed to send booking success email: " + e.getMessage());
        }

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

        String oldStatus = appointment.getStatus();
        String newStatus = request.getStatus();

        // Security check: If the user is a guest (not ADMIN, MANAGER, or STAFF),
        // they can only modify this appointment if their request phone matches the appointment phone.
        boolean isPrivileged = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getAuthorities().stream()
                .map(org.springframework.security.core.GrantedAuthority::getAuthority)
                .anyMatch(role -> role.equals("ROLE_ADMIN") || role.equals("ROLE_MANAGER") || role.equals("ROLE_STAFF"));

        if (!isPrivileged) {
            if (appointment.getPhone() == null || !appointment.getPhone().trim().equals(request.getPhone() != null ? request.getPhone().trim() : "")) {
                throw new RuntimeException("Unauthorized: Phone number mismatch. You can only modify your own appointments.");
            }
        }

        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() ->
                        new RuntimeException("Vehicle not found"));

        appointment.setVehicle(vehicle);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setCustomerName(request.getCustomerName());
        appointment.setPhone(request.getPhone());
        appointment.setServiceRequest(request.getServiceRequest());
        appointment.setStatus(newStatus);
        appointment.setNote(request.getNote());

        appointment = appointmentRepository.save(appointment);

        // Gửi email thông báo cập nhật trạng thái nếu thay đổi sang CONFIRMED hoặc CANCELLED
        if (newStatus != null && !newStatus.equals(oldStatus)) {
            if (newStatus.equals("CONFIRMED") || newStatus.equals("CANCELLED")) {
                try {
                    String email = (appointment.getVehicle() != null && appointment.getVehicle().getCustomer() != null) ? 
                            appointment.getVehicle().getCustomer().getEmail() : null;
                    if (email != null && !email.trim().isEmpty()) {
                        emailService.sendAppointmentStatusEmail(
                                email,
                                appointment.getCustomerName(),
                                appointment.getId(),
                                appointment.getAppointmentDate(),
                                newStatus
                        );
                    }
                } catch (Exception e) {
                    System.err.println("Failed to send status update email: " + e.getMessage());
                }
            }
        }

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
                .vehicleId(appointment.getVehicle() != null ? appointment.getVehicle().getId() : null)
                .licensePlate(appointment.getVehicle() != null ? appointment.getVehicle().getLicensePlate() : null)
                .appointmentDate(appointment.getAppointmentDate())
                .customerName(appointment.getCustomerName())
                .phone(appointment.getPhone())
                .serviceRequest(appointment.getServiceRequest())
                .status(appointment.getStatus())
                .note(appointment.getNote())
                .build();
    }
}