package com.garage.management.repository;

import com.garage.management.entity.Part;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PartRepository extends JpaRepository<Part, Long> {

    @Query("SELECT p FROM Part p WHERE " +
           "LOWER(p.partName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.unit) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Part> search(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT p FROM Part p WHERE " +
           "LOWER(p.partName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.unit) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Part> searchAllByKeyword(@Param("keyword") String keyword);
}