package com.garage.management.service;

import com.garage.management.dto.NewsRequest;
import com.garage.management.dto.NewsResponse;
import com.garage.management.entity.News;
import com.garage.management.entity.NewsCategory;
import com.garage.management.entity.User;
import com.garage.management.repository.NewsCategoryRepository;
import com.garage.management.repository.NewsRepository;
import com.garage.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NewsService {

    private final NewsRepository newsRepository;
    private final NewsCategoryRepository newsCategoryRepository;
    private final UserRepository userRepository;

    public NewsResponse create(NewsRequest request) {
        NewsCategory category = resolveCategory(request.getCategoryId());
        User author = resolveAuthor(request.getAuthorId());
        String slug = resolveSlug(request.getSlug(), request.getTitle(), null);

        News news = News.builder()
                .title(request.getTitle())
                .slug(slug)
                .content(request.getContent())
                .image(request.getImage())
                .status(request.getStatus() != null ? request.getStatus() : "INACTIVE")
                .category(category)
                .author(author)
                .build();

        news = newsRepository.save(news);
        return mapToResponse(news);
    }

    public List<NewsResponse> getAll() {
        return newsRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<NewsResponse> getActive() {
        return newsRepository.findByStatus("ACTIVE")
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<NewsResponse> getByCategory(Long categoryId) {
        return newsRepository.findByCategoryId(categoryId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public List<NewsResponse> getActiveByCategoryId(Long categoryId) {
        return newsRepository.findByCategoryIdAndStatus(categoryId, "ACTIVE")
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    public NewsResponse getById(Long id) {
        News news = newsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết với id: " + id));
        return mapToResponse(news);
    }

    public NewsResponse getBySlug(String slug) {
        News news = newsRepository.findBySlug(slug)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết với slug: " + slug));
        return mapToResponse(news);
    }

    public NewsResponse update(Long id, NewsRequest request) {
        News news = newsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết với id: " + id));

        NewsCategory category = resolveCategory(request.getCategoryId());
        User author = resolveAuthor(request.getAuthorId());
        String slug = resolveSlug(request.getSlug(), request.getTitle(), id);

        news.setTitle(request.getTitle());
        news.setSlug(slug);
        news.setContent(request.getContent());
        news.setImage(request.getImage());
        if (request.getStatus() != null) {
            news.setStatus(request.getStatus());
        }
        news.setCategory(category);
        news.setAuthor(author);

        news = newsRepository.save(news);
        return mapToResponse(news);
    }

    public void delete(Long id) {
        if (!newsRepository.existsById(id)) {
            throw new RuntimeException("Không tìm thấy bài viết với id: " + id);
        }
        newsRepository.deleteById(id);
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private NewsCategory resolveCategory(Long categoryId) {
        if (categoryId == null) return null;
        return newsCategoryRepository.findById(categoryId).orElse(null);
    }

    private User resolveAuthor(Long authorId) {
        if (authorId == null) return null;
        return userRepository.findById(authorId).orElse(null);
    }

    private String resolveSlug(String provided, String title, Long currentId) {
        String slug = (provided != null && !provided.isBlank())
                ? provided.trim()
                : NewsCategoryService.generateSlug(title);

        // Check slug uniqueness — allow same slug for same record on update
        if (newsRepository.existsBySlug(slug)) {
            News existing = newsRepository.findBySlug(slug).orElse(null);
            if (existing == null || !existing.getId().equals(currentId)) {
                slug = slug + "-" + System.currentTimeMillis();
            }
        }
        return slug;
    }

    private NewsResponse mapToResponse(News news) {
        return NewsResponse.builder()
                .id(news.getId())
                .title(news.getTitle())
                .slug(news.getSlug())
                .content(news.getContent())
                .image(news.getImage())
                .status(news.getStatus())
                .categoryId(news.getCategory() != null ? news.getCategory().getId() : null)
                .categoryName(news.getCategory() != null ? news.getCategory().getName() : null)
                .authorId(news.getAuthor() != null ? news.getAuthor().getId() : null)
                .authorName(news.getAuthor() != null ? news.getAuthor().getFullName() : null)
                .createdAt(news.getCreatedAt())
                .updatedAt(news.getUpdatedAt())
                .build();
    }
}
