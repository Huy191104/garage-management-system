package com.garage.management.service;

import com.garage.management.dto.DashboardResponse;
import com.garage.management.dto.MonthlyRevenueDTO;
import com.garage.management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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

        // Tính toán doanh thu 6 tháng gần nhất
        YearMonth currentMonth = YearMonth.now();
        List<YearMonth> last6Months = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            last6Months.add(currentMonth.minusMonths(i));
        }

        Map<YearMonth, BigDecimal> monthlyRevenueMap = invoiceRepository.findAll().stream()
                .filter(invoice -> invoice.getInvoiceDate() != null)
                .collect(Collectors.groupingBy(
                        invoice -> YearMonth.from(invoice.getInvoiceDate()),
                        Collectors.reducing(
                                BigDecimal.ZERO,
                                invoice -> invoice.getTotalAmount() != null ? invoice.getTotalAmount() : BigDecimal.ZERO,
                                BigDecimal::add
                        )
                ));

        List<MonthlyRevenueDTO> monthlyRevenueList = last6Months.stream()
                .map(ym -> MonthlyRevenueDTO.builder()
                        .month(String.format("T%02d/%d", ym.getMonthValue(), ym.getYear() % 100))
                        .revenue(monthlyRevenueMap.getOrDefault(ym, BigDecimal.ZERO))
                        .build())
                .collect(Collectors.toList());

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
                .doneRepairOrders(repairOrderRepository.countByStatus("DONE"))
                .monthlyRevenue(monthlyRevenueList)
                .build();
    }
}