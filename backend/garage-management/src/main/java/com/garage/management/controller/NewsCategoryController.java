package com.garage.management.controller;

import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.NewsCategoryRequest;
import com.garage.management.dto.NewsCategoryResponse;
import com.garage.management.service.NewsCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/news-categories")
@RequiredArgsConstructor
public class NewsCategoryController {

    private final NewsCategoryService newsCategoryService;

    @PostMapping
    public ApiResponse<NewsCategoryResponse> create(@Valid @RequestBody NewsCategoryRequest request) {
        return ApiResponse.<NewsCategoryResponse>builder()
                .success(true)
                .message("Tạo danh mục tin tức thành công")
                .data(newsCategoryService.create(request))
                .build();
    }

    @GetMapping
    public ApiResponse<List<NewsCategoryResponse>> getAll() {
        return ApiResponse.<List<NewsCategoryResponse>>builder()
                .success(true)
                .message("Lấy danh sách danh mục thành công")
                .data(newsCategoryService.getAll())
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<NewsCategoryResponse> getById(@PathVariable Long id) {
        return ApiResponse.<NewsCategoryResponse>builder()
                .success(true)
                .message("Lấy danh mục thành công")
                .data(newsCategoryService.getById(id))
                .build();
    }

    @PutMapping("/{id}")
    public ApiResponse<NewsCategoryResponse> update(@PathVariable Long id,
                                                    @Valid @RequestBody NewsCategoryRequest request) {
        return ApiResponse.<NewsCategoryResponse>builder()
                .success(true)
                .message("Cập nhật danh mục thành công")
                .data(newsCategoryService.update(id, request))
                .build();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        newsCategoryService.delete(id);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Xóa danh mục thành công")
                .data(null)
                .build();
    }
}
