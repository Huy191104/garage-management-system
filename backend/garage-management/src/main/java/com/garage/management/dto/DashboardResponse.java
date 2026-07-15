package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardResponse {

    private long totalCustomers;

    private long totalVehicles;

    private long totalAppointments;

    private long totalRepairOrders;

    private long totalInvoices;

    private BigDecimal totalRevenue;

    private long totalUsers;

    private long pendingRepairOrders;

    private long processingRepairOrders;

    private long doneRepairOrders;

    private List<MonthlyRevenueDTO> monthlyRevenue;
}