package com.garage.management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class NewsRequest {

    @NotBlank(message = "Tiêu đề bài viết là bắt buộc")
    private String title;

    private String slug;

    private String content;

    private String image;

    private String status; // ACTIVE | INACTIVE

    private Long categoryId;

    private Long authorId;
}
