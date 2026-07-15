package com.garage.management.controller;

import com.garage.management.dto.ApiResponse;
import com.garage.management.dto.NewsRequest;
import com.garage.management.dto.NewsResponse;
import com.garage.management.service.NewsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/news")
@RequiredArgsConstructor
public class NewsController {

    private final NewsService newsService;

    // CREATE
    @PostMapping
    public ApiResponse<NewsResponse> create(@Valid @RequestBody NewsRequest request) {
        return ApiResponse.<NewsResponse>builder()
                .success(true)
                .message("Tạo bài viết thành công")
                .data(newsService.create(request))
                .build();
    }

    // GET ALL (admin)
    @GetMapping
    public ApiResponse<List<NewsResponse>> getAll() {
        return ApiResponse.<List<NewsResponse>>builder()
                .success(true)
                .message("Lấy danh sách bài viết thành công")
                .data(newsService.getAll())
                .build();
    }

    // GET ACTIVE (public)
    @GetMapping("/active")
    public ApiResponse<List<NewsResponse>> getActive() {
        return ApiResponse.<List<NewsResponse>>builder()
                .success(true)
                .message("Lấy danh sách bài viết đang hoạt động thành công")
                .data(newsService.getActive())
                .build();
    }

    // GET BY CATEGORY (admin — all statuses)
    @GetMapping("/category/{categoryId}")
    public ApiResponse<List<NewsResponse>> getByCategory(@PathVariable Long categoryId) {
        return ApiResponse.<List<NewsResponse>>builder()
                .success(true)
                .message("Lấy bài viết theo danh mục thành công")
                .data(newsService.getByCategory(categoryId))
                .build();
    }

    // GET ACTIVE BY CATEGORY (public)
    @GetMapping("/category/{categoryId}/active")
    public ApiResponse<List<NewsResponse>> getActiveByCategoryId(@PathVariable Long categoryId) {
        return ApiResponse.<List<NewsResponse>>builder()
                .success(true)
                .message("Lấy bài viết đang hoạt động theo danh mục thành công")
                .data(newsService.getActiveByCategoryId(categoryId))
                .build();
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ApiResponse<NewsResponse> getById(@PathVariable Long id) {
        return ApiResponse.<NewsResponse>builder()
                .success(true)
                .message("Lấy bài viết thành công")
                .data(newsService.getById(id))
                .build();
    }

    // GET BY SLUG (SEO-friendly URL)
    @GetMapping("/slug/{slug}")
    public ApiResponse<NewsResponse> getBySlug(@PathVariable String slug) {
        return ApiResponse.<NewsResponse>builder()
                .success(true)
                .message("Lấy bài viết theo slug thành công")
                .data(newsService.getBySlug(slug))
                .build();
    }

    // UPDATE
    @PutMapping("/{id}")
    public ApiResponse<NewsResponse> update(@PathVariable Long id,
                                            @Valid @RequestBody NewsRequest request) {
        return ApiResponse.<NewsResponse>builder()
                .success(true)
                .message("Cập nhật bài viết thành công")
                .data(newsService.update(id, request))
                .build();
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        newsService.delete(id);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Xóa bài viết thành công")
                .data(null)
                .build();
    }
}
