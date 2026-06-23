package com.garage.management.repository;

import com.garage.management.entity.RepairService;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RepairServiceRepository extends JpaRepository<RepairService, Long> {
}