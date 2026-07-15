package com.garage.management.service;

import com.garage.management.dto.NewsCategoryRequest;
import com.garage.management.dto.NewsCategoryResponse;
import com.garage.management.entity.NewsCategory;
import com.garage.management.repository.NewsCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class NewsCategoryService {

    private final NewsCategoryRepository newsCategoryRepository;

    public NewsCategoryResponse create(NewsCategoryRequest request) {
        String slug = resolveSlug(request.getSlug(), request.getName());
        NewsCategory category = NewsCategory.builder()
                .name(request.getName())
                .description(request.getDescription())
                .slug(slug)
                .build();
        category = newsCategoryRepository.save(category);
        return mapToResponse(category);
    }

    public List<NewsCategoryResponse> getAll() {
        return newsCategoryRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public NewsCategoryResponse getById(Long id) {
        NewsCategory category = newsCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục tin tức với id: " + id));
        return mapToResponse(category);
    }

    public NewsCategoryResponse update(Long id, NewsCategoryRequest request) {
        NewsCategory category = newsCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục tin tức với id: " + id));

        String slug = resolveSlug(request.getSlug(), request.getName());
        // Allow same slug on update (if same record)
        if (!slug.equals(category.getSlug()) && newsCategoryRepository.existsBySlug(slug)) {
            slug = slug + "-" + id;
        }

        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setSlug(slug);
        category = newsCategoryRepository.save(category);
        return mapToResponse(category);
    }

    public void delete(Long id) {
        if (!newsCategoryRepository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy danh mục tin tức với id: " + id);
        }
        newsCategoryRepository.deleteById(id);
    }

    // Auto-generate slug from name
    public static String generateSlug(String input) {
        if (input == null) return "";
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        String ascii = pattern.matcher(normalized).replaceAll("");
        return ascii.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("[\\s_]+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");
    }

    private String resolveSlug(String providedSlug, String name) {
        String slug = (providedSlug != null && !providedSlug.isBlank())
                ? providedSlug.trim()
                : generateSlug(name);
        // Ensure uniqueness by appending timestamp if conflict
        if (newsCategoryRepository.existsBySlug(slug)) {
            slug = slug + "-" + System.currentTimeMillis();
        }
        return slug;
    }

    private NewsCategoryResponse mapToResponse(NewsCategory category) {
        return NewsCategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .slug(category.getSlug())
                .build();
    }
}
