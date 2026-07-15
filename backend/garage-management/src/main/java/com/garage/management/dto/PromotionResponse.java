package com.garage.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PromotionResponse {

    private Long id;
    private String title;
    private String description;
    private BigDecimal discountPercentage;
    private String imageUrl;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    private String code;
}
