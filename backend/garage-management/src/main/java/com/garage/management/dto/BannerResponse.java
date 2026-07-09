package com.garage.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BannerResponse {

    private Long id;
    private String title;
    private String imageUrl;
    private String buttonText;
    private String buttonLink;
    private Integer sortOrder;
    private String status;
}
