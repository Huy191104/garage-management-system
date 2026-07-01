package com.garage.management.config;

import com.garage.management.entity.Role;
import com.garage.management.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;

    @Override
    public void run(String... args) {
        createRole("ADMIN");
        createRole("MANAGER");
        createRole("STAFF");
        createRole("TECHNICIAN");
        createRole("CUSTOMER");
    }

    private void createRole(String roleName) {

        if (roleRepository.findByName(roleName).isEmpty()) {

            roleRepository.save(
                    Role.builder()
                            .name(roleName)
                            .build()
            );
        }
    }
}