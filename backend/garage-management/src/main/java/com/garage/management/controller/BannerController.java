package com.garage.management.controller;

import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.BannerRequest;
import com.garage.management.dto.BannerResponse;
import com.garage.management.service.BannerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/banners")
@RequiredArgsConstructor
public class BannerController {

    private final BannerService bannerService;

    // CREATE
    @PostMapping
    public ApiResponse<BannerResponse> create(@Valid @RequestBody BannerRequest request) {
        return ApiResponse.<BannerResponse>builder()
                .success(true)
                .message("Create banner successfully")
                .data(bannerService.create(request))
                .build();
    }

    // GET ALL
    @GetMapping
    public ApiResponse<List<BannerResponse>> getAll() {
        return ApiResponse.<List<BannerResponse>>builder()
                .success(true)
                .message("Get all banners successfully")
                .data(bannerService.getAll())
                .build();
    }

    // GET ACTIVE BANNERS
    @GetMapping("/active")
    public ApiResponse<List<BannerResponse>> getActiveBanners() {
        return ApiResponse.<List<BannerResponse>>builder()
                .success(true)
                .message("Get active banners successfully")
                .data(bannerService.getActiveBanners())
                .build();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<BannerResponse> getById(@PathVariable Long id) {
        return ApiResponse.<BannerResponse>builder()
                .success(true)
                .message("Get banner successfully")
                .data(bannerService.getById(id))
                .build();
    }

    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<BannerResponse> update(@PathVariable Long id, @Valid @RequestBody BannerRequest request) {
        return ApiResponse.<BannerResponse>builder()
                .success(true)
                .message("Update banner successfully")
                .data(bannerService.update(id, request))
                .build();
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        bannerService.delete(id);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Delete banner successfully")
                .data(null)
                .build();
    }
}
