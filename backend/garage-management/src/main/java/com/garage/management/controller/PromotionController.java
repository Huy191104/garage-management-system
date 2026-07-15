package com.garage.management.controller;

import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.PromotionRequest;
import com.garage.management.dto.PromotionResponse;
import com.garage.management.service.PromotionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    // CREATE
    @PostMapping
    public ApiResponse<PromotionResponse> create(@Valid @RequestBody PromotionRequest request) {
        return ApiResponse.<PromotionResponse>builder()
                .success(true)
                .message("Create promotion successfully")
                .data(promotionService.create(request))
                .build();
    }

    // GET ALL
    @GetMapping
    public ApiResponse<List<PromotionResponse>> getAll() {
        return ApiResponse.<List<PromotionResponse>>builder()
                .success(true)
                .message("Get all promotions successfully")
                .data(promotionService.getAll())
                .build();
    }

    // GET ACTIVE PROMOTIONS
    @GetMapping("/active")
    public ApiResponse<List<PromotionResponse>> getActivePromotions() {
        return ApiResponse.<List<PromotionResponse>>builder()
                .success(true)
                .message("Get active promotions successfully")
                .data(promotionService.getActivePromotions())
                .build();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<PromotionResponse> getById(@PathVariable Long id) {
        return ApiResponse.<PromotionResponse>builder()
                .success(true)
                .message("Get promotion successfully")
                .data(promotionService.getById(id))
                .build();
    }

    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<PromotionResponse> update(@PathVariable Long id, @Valid @RequestBody PromotionRequest request) {
        return ApiResponse.<PromotionResponse>builder()
                .success(true)
                .message("Update promotion successfully")
                .data(promotionService.update(id, request))
                .build();
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        promotionService.delete(id);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Delete promotion successfully")
                .data(null)
                .build();
    }

    // GET BY CODE
    @GetMapping("/code/{code}")
    public ApiResponse<PromotionResponse> getByCode(
            @PathVariable String code,
            @RequestParam(required = false) Long repairOrderId) {
        return ApiResponse.<PromotionResponse>builder()
                .success(true)
                .message("Get promotion by code successfully")
                .data(promotionService.getByCode(code, repairOrderId))
                .build();
    }
}
