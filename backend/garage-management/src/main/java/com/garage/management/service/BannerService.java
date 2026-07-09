package com.garage.management.service;

import com.garage.management.dto.BannerRequest;
import com.garage.management.dto.BannerResponse;
import com.garage.management.entity.Banner;
import com.garage.management.repository.BannerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BannerService {

    private final BannerRepository bannerRepository;

    // CREATE
    public BannerResponse create(BannerRequest request) {
        Banner banner = Banner.builder()
                .title(request.getTitle())
                .imageUrl(request.getImageUrl())
                .buttonText(request.getButtonText())
                .buttonLink(request.getButtonLink())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .status(request.getStatus() != null ? request.getStatus() : "ACTIVE")
                .build();

        banner = bannerRepository.save(banner);
        return mapToResponse(banner);
    }

    // GET ALL
    public List<BannerResponse> getAll() {
        return bannerRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET ACTIVE BANNERS Sorted by sortOrder
    public List<BannerResponse> getActiveBanners() {
        return bannerRepository.findByStatusOrderBySortOrderAsc("ACTIVE")
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public BannerResponse getById(Long id) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Banner not found"));
        return mapToResponse(banner);
    }

    // UPDATE
    public BannerResponse update(Long id, BannerRequest request) {
        Banner banner = bannerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Banner not found"));

        banner.setTitle(request.getTitle());
        banner.setImageUrl(request.getImageUrl());
        banner.setButtonText(request.getButtonText());
        banner.setButtonLink(request.getButtonLink());
        if (request.getSortOrder() != null) {
            banner.setSortOrder(request.getSortOrder());
        }
        if (request.getStatus() != null) {
            banner.setStatus(request.getStatus());
        }

        banner = bannerRepository.save(banner);
        return mapToResponse(banner);
    }

    // DELETE
    public void delete(Long id) {
        if (!bannerRepository.existsById(id)) {
            throw new RuntimeException("Banner not found");
        }
        bannerRepository.deleteById(id);
    }

    // MAPPER
    private BannerResponse mapToResponse(Banner banner) {
        return BannerResponse.builder()
                .id(banner.getId())
                .title(banner.getTitle())
                .imageUrl(banner.getImageUrl())
                .buttonText(banner.getButtonText())
                .buttonLink(banner.getButtonLink())
                .sortOrder(banner.getSortOrder())
                .status(banner.getStatus())
                .build();
    }
}
