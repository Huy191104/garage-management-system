package com.garage.management.repository;

import com.garage.management.entity.RepairOrderPart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairOrderPartRepository
        extends JpaRepository<RepairOrderPart, Long> {

    List<RepairOrderPart>
    findByRepairOrderId(Long repairOrderId);
}