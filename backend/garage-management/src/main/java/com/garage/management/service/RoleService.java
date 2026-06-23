package com.garage.management.service;

import com.garage.management.dto.RoleRequest;
import com.garage.management.dto.RoleResponse;
import com.garage.management.entity.Role;
import com.garage.management.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoleService {

    private final RoleRepository roleRepository;

    // CREATE
    public RoleResponse create(RoleRequest request) {

        Role role = Role.builder()
                .name(request.getName())
                .build();

        role = roleRepository.save(role);

        return mapToResponse(role);
    }

    // GET ALL
    public List<RoleResponse> getAll() {
        return roleRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    public RoleResponse getById(Long id) {
        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        return mapToResponse(role);
    }

    // UPDATE
    public RoleResponse update(Long id, RoleRequest request) {

        Role role = roleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        role.setName(request.getName());

        roleRepository.save(role);

        return mapToResponse(role);
    }

    // DELETE
    public void delete(Long id) {
        if (!roleRepository.existsById(id)) {
            throw new RuntimeException("Role not found");
        }
        roleRepository.deleteById(id);
    }

    private RoleResponse mapToResponse(Role role) {
        return RoleResponse.builder()
                .id(role.getId())
                .name(role.getName())
                .build();
    }
}