package com.garage.management.repository;

import com.garage.management.entity.VehicleBrand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VehicleBrandRepository extends JpaRepository<VehicleBrand, Long> {

    Optional<VehicleBrand> findByName(String name);

    boolean existsByName(String name);
}