package com.garage.management.service;

import com.garage.management.dto.PromotionRequest;
import com.garage.management.dto.PromotionResponse;
import com.garage.management.entity.Promotion;
import com.garage.management.repository.PromotionRepository;
import com.garage.management.repository.RepairOrderServiceDetailRepository;
import com.garage.management.entity.RepairOrderServiceDetail;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promotionRepository;
    private final RepairOrderServiceDetailRepository serviceDetailRepository;

    // CREATE
    public PromotionResponse create(PromotionRequest request) {
        Promotion promotion = Promotion.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .discountPercentage(request.getDiscountPercentage())
                .imageUrl(request.getImageUrl())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(request.getStatus() != null ? request.getStatus() : "ACTIVE")
                .code(request.getCode())
                .build();

        promotion = promotionRepository.save(promotion);
        return mapToResponse(promotion);
    }

    // GET ALL
    public List<PromotionResponse> getAll() {
        return promotionRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET ACTIVE PROMOTIONS (Active status and current date in range)
    public List<PromotionResponse> getActivePromotions() {
        LocalDate today = LocalDate.now();
        return promotionRepository.findByStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual("ACTIVE", today, today)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public PromotionResponse getById(Long id) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promotion not found"));
        return mapToResponse(promotion);
    }

    // UPDATE
    public PromotionResponse update(Long id, PromotionRequest request) {
        Promotion promotion = promotionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Promotion not found"));

        promotion.setTitle(request.getTitle());
        promotion.setDescription(request.getDescription());
        promotion.setDiscountPercentage(request.getDiscountPercentage());
        promotion.setImageUrl(request.getImageUrl());
        promotion.setStartDate(request.getStartDate());
        promotion.setEndDate(request.getEndDate());
        if (request.getStatus() != null) {
            promotion.setStatus(request.getStatus());
        }
        promotion.setCode(request.getCode());

        promotion = promotionRepository.save(promotion);
        return mapToResponse(promotion);
    }

    // DELETE
    public void delete(Long id) {
        if (!promotionRepository.existsById(id)) {
            throw new RuntimeException("Promotion not found");
        }
        promotionRepository.deleteById(id);
    }

    // GET BY CODE
    public PromotionResponse getByCode(String code, Long repairOrderId) {
        Promotion promotion = promotionRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Mã khuyến mãi không tồn tại"));

        if (repairOrderId != null) {
            List<RepairOrderServiceDetail> serviceDetails = serviceDetailRepository.findByRepairOrderId(repairOrderId);
            if (!isPromotionApplicableToOrder(promotion, serviceDetails)) {
                throw new RuntimeException("Mã khuyến mãi này chỉ áp dụng cho dịch vụ cụ thể trong chương trình và không có trong phiếu sửa chữa của bạn.");
            }
        }

        return mapToResponse(promotion);
    }

    private boolean isPromotionApplicableToOrder(Promotion promotion, List<RepairOrderServiceDetail> serviceDetails) {
        if (promotion == null || serviceDetails == null || serviceDetails.isEmpty()) {
            return false;
        }
        
        String promoTitle = promotion.getTitle().toLowerCase();
        
        boolean isServiceSpecificPromo = false;
        String[] keywords = {"nhớt", "dầu", "phanh", "thắng", "lốp", "vỏ", "bánh", "ắc quy", "pin", "bình", "điều hòa", "lạnh", "máy lạnh", "động cơ", "máy"};
        
        for (String kw : keywords) {
            if (promoTitle.contains(kw)) {
                isServiceSpecificPromo = true;
                break;
            }
        }
        
        if (!isServiceSpecificPromo) {
            return true;
        }
        
        for (RepairOrderServiceDetail detail : serviceDetails) {
            if (detail.getService() != null && detail.getService().getServiceName() != null) {
                String serviceName = detail.getService().getServiceName().toLowerCase();
                for (String kw : keywords) {
                    if (promoTitle.contains(kw) && serviceName.contains(kw)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }

    // MAPPER
    private PromotionResponse mapToResponse(Promotion promotion) {
        return PromotionResponse.builder()
                .id(promotion.getId())
                .title(promotion.getTitle())
                .description(promotion.getDescription())
                .discountPercentage(promotion.getDiscountPercentage())
                .imageUrl(promotion.getImageUrl())
                .startDate(promotion.getStartDate())
                .endDate(promotion.getEndDate())
                .status(promotion.getStatus())
                .code(promotion.getCode())
                .build();
    }
}
