package com.garage.management.repository;

import com.garage.management.entity.NewsCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NewsCategoryRepository extends JpaRepository<NewsCategory, Long> {
    Optional<NewsCategory> findBySlug(String slug);
    boolean existsBySlug(String slug);
}
