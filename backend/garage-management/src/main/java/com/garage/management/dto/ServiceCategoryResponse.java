package com.garage.management.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ServiceCategoryResponse {

    private Long id;

    private String name;

    private String description;
}