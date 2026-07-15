package com.garage.management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class NewsCategoryRequest {

    @NotBlank(message = "Tên danh mục là bắt buộc")
    private String name;

    private String description;

    private String slug;
}
