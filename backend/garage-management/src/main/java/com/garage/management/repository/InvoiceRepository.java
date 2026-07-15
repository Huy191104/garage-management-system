package com.garage.management.repository;

import com.garage.management.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository
        extends JpaRepository<Invoice, Long> {

    boolean existsByRepairOrderId(Long repairOrderId);
    java.util.Optional<Invoice> findByRepairOrderId(Long repairOrderId);
}