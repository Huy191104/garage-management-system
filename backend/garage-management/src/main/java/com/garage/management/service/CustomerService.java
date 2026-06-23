package com.garage.management.service;

import com.garage.management.dto.*;
import com.garage.management.entity.Customer;
import com.garage.management.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;

    // CREATE
    public CustomerResponse create(CustomerRequest request) {

        Customer customer = Customer.builder()
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .address(request.getAddress())
                .build();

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
                .build();
    }
}