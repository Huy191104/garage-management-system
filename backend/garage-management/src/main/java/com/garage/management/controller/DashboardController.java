package com.garage.management.controller;

import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.DashboardResponse;
import com.garage.management.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    public ApiResponse<DashboardResponse> getDashboard() {

        return ApiResponse.<DashboardResponse>builder()
                .success(true)
                .message("Get dashboard successfully")
                .data(
                        dashboardService.getDashboard()
                )
                .build();
    }
}