package com.garage.management.repository;

import com.garage.management.entity.RepairOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RepairOrderRepository extends JpaRepository<RepairOrder, Long> {
    
    long countByStatus(String status);

    @Query("SELECT r FROM RepairOrder r WHERE " +
           "LOWER(r.vehicle.licensePlate) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(r.staff.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(r.status) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<RepairOrder> search(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT r FROM RepairOrder r WHERE " +
           "LOWER(r.vehicle.licensePlate) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(r.staff.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(r.status) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<RepairOrder> searchAllByKeyword(@Param("keyword") String keyword);
}