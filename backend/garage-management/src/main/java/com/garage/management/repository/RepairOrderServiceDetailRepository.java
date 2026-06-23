package com.garage.management.repository;

import com.garage.management.entity.RepairOrderServiceDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairOrderServiceDetailRepository
        extends JpaRepository<RepairOrderServiceDetail, Long> {

    List<RepairOrderServiceDetail>
    findByRepairOrderId(Long repairOrderId);
}