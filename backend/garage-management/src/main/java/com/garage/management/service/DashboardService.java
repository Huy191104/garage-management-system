package com.garage.management.service;

import com.garage.management.dto.DashboardResponse;
import com.garage.management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;
    private final AppointmentRepository appointmentRepository;
    private final RepairOrderRepository repairOrderRepository;
    private final InvoiceRepository invoiceRepository;
    private final UserRepository userRepository;

    public DashboardResponse getDashboard() {
        BigDecimal revenue = invoiceRepository.findAll()
                .stream()
                .map(invoice -> invoice.getTotalAmount() != null ? invoice.getTotalAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardResponse.builder()
                .totalCustomers(customerRepository.count())
                .totalVehicles(vehicleRepository.count())
                .totalAppointments(appointmentRepository.count())
                .totalRepairOrders(repairOrderRepository.count())
                .totalInvoices(invoiceRepository.count())
                .totalRevenue(revenue)
                .totalUsers(userRepository.count())
                .pendingRepairOrders(repairOrderRepository.countByStatus("PENDING"))
                .processingRepairOrders(repairOrderRepository.countByStatus("PROCESSING"))
                .doneRepairOrders(repairOrderRepository.countByStatus("COMPLETED"))
                .build();
    }
}