package com.garage.management.repository;

import com.garage.management.entity.News;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface NewsRepository extends JpaRepository<News, Long> {
    List<News> findByStatus(String status);
    List<News> findByCategoryId(Long categoryId);
    List<News> findByCategoryIdAndStatus(Long categoryId, String status);
    Optional<News> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
