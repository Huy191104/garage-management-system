package com.garage.management.repository;

import com.garage.management.entity.Promotion;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PromotionRepository extends JpaRepository<Promotion, Long> {

    List<Promotion> findByStatus(String status);

    List<Promotion> findByStatusAndStartDateLessThanEqualAndEndDateGreaterThanEqual(String status, LocalDate start, LocalDate end);

    Optional<Promotion> findByCode(String code);
}
