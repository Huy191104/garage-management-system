package com.garage.management.service;

import com.garage.management.dto.*;
import com.garage.management.entity.Customer;
import com.garage.management.entity.User;
import com.garage.management.entity.Role;
import com.garage.management.repository.CustomerRepository;
import com.garage.management.repository.UserRepository;
import com.garage.management.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    // CREATE
    public CustomerResponse create(CustomerRequest request) {

        java.util.Optional<Customer> existing = customerRepository.findByPhone(request.getPhone());
        if (existing.isPresent()) {
            return mapToResponse(existing.get());
        }

        Customer customer = Customer.builder()
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .address(request.getAddress())
                .build();

        if (request.getUsername() != null && !request.getUsername().trim().isEmpty() &&
            request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
            
            if (userRepository.existsByUsername(request.getUsername().trim())) {
                throw new RuntimeException("Tên đăng nhập đã tồn tại trên hệ thống");
            }
            
            Role role = roleRepository.findByName("CUSTOMER")
                    .orElseThrow(() -> new RuntimeException("Vai trò CUSTOMER không tồn tại"));
            
            User user = User.builder()
                    .fullName(request.getFullName())
                    .username(request.getUsername().trim())
                    .email(request.getEmail())
                    .password(passwordEncoder.encode(request.getPassword().trim()))
                    .role(role)
                    .build();
                    
            customer.setUser(user);
        }

        customer = customerRepository.save(customer);

        return mapToResponse(customer);
    }

    // GET ALL
    public List<CustomerResponse> getAll(String keyword, Integer page, Integer size) {
        if (page == null || size == null) {
            List<Customer> list;
            if (keyword != null && !keyword.trim().isEmpty()) {
                list = customerRepository.searchAllByKeyword(keyword);
            } else {
                list = customerRepository.findAll();
            }
            return list.stream().map(this::mapToResponse).toList();
        }

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        org.springframework.data.domain.Page<Customer> customerPage;
        if (keyword != null && !keyword.trim().isEmpty()) {
            customerPage = customerRepository.search(keyword, pageable);
        } else {
            customerPage = customerRepository.findAll(pageable);
        }
        return customerPage.getContent().stream().map(this::mapToResponse).toList();
    }

    // GET BY ID
    public CustomerResponse getById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        return mapToResponse(customer);
    }

    // UPDATE
    public CustomerResponse update(Long id, CustomerRequest request) {

        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        customer.setFullName(request.getFullName());
        customer.setPhone(request.getPhone());
        customer.setEmail(request.getEmail());
        customer.setAddress(request.getAddress());

        if (request.getUsername() != null && !request.getUsername().trim().isEmpty()) {
            String newUsername = request.getUsername().trim();
            Role role = roleRepository.findByName("CUSTOMER")
                    .orElseThrow(() -> new RuntimeException("Vai trò CUSTOMER không tồn tại"));

            if (customer.getUser() != null) {
                User user = customer.getUser();
                if (!user.getUsername().equals(newUsername) && userRepository.existsByUsername(newUsername)) {
                    throw new RuntimeException("Tên đăng nhập đã tồn tại trên hệ thống");
                }
                user.setUsername(newUsername);
                user.setFullName(request.getFullName());
                user.setEmail(request.getEmail());
                if (request.getPassword() != null && !request.getPassword().trim().isEmpty()) {
                    user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
                }
            } else {
                if (userRepository.existsByUsername(newUsername)) {
                    throw new RuntimeException("Tên đăng nhập đã tồn tại trên hệ thống");
                }
                if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
                    throw new RuntimeException("Mật khẩu là bắt buộc khi tạo tài khoản mới");
                }
                User user = User.builder()
                        .fullName(request.getFullName())
                        .username(newUsername)
                        .email(request.getEmail())
                        .password(passwordEncoder.encode(request.getPassword().trim()))
                        .role(role)
                        .build();
                customer.setUser(user);
            }
        }

        customerRepository.save(customer);

        return mapToResponse(customer);
    }

    // DELETE
    public void delete(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new RuntimeException("Customer not found");
        }
        customerRepository.deleteById(id);
    }

    // MAPPER
    private CustomerResponse mapToResponse(Customer customer) {
        return CustomerResponse.builder()
                .id(customer.getId())
                .fullName(customer.getFullName())
                .phone(customer.getPhone())
                .email(customer.getEmail())
                .address(customer.getAddress())
                .username(customer.getUser() != null ? customer.getUser().getUsername() : null)
                .hasAccount(customer.getUser() != null)
                .build();
    }
}