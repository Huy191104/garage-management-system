package com.garage.management.service;

import com.garage.management.dto.RegisterRequest;
import com.garage.management.dto.RegisterCustomerRequest;
import com.garage.management.entity.Customer;
import com.garage.management.entity.Role;
import com.garage.management.entity.User;
import com.garage.management.repository.RoleRepository;
import com.garage.management.repository.UserRepository;
import com.garage.management.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.garage.management.dto.LoginRequest;
import com.garage.management.dto.LoginResponse;
import com.garage.management.dto.UserRequest;
import com.garage.management.dto.UserResponse;
import com.garage.management.dto.ChangePasswordRequest;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;
    private UserResponse mapToResponse(User user) {
        String phone = null;
        String address = null;
        if (user.getCustomer() != null) {
            phone = user.getCustomer().getPhone();
            address = user.getCustomer().getAddress();
        }
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .phone(phone)
                .address(address)
                .build();
    }

    public String register(RegisterRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            return "Username already exists";
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            return "Email already exists";
        }

        Role role = roleRepository
                .findByName("STAFF")
                .orElseThrow(() -> new RuntimeException("Role not found"));

        User user = User.builder()
                .fullName(request.getFullName())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )
                .role(role)
                .build();

        userRepository.save(user);

        return "Register successful";
    }

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Tên đăng nhập hoặc mật khẩu không đúng"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtService.generateToken(userDetails);

        Long customerId = null;
        if (user.getCustomer() != null) {
            customerId = user.getCustomer().getId();
        }

        return LoginResponse.builder()
                .id(user.getId())
                .message("Đăng nhập thành công")
                .token(token)
                .username(user.getUsername())
                .fullName(user.getFullName())
                .role(user.getRole().getName())
                .customerId(customerId)
                .build();
    }

    public String registerCustomer(RegisterCustomerRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Tên đăng nhập đã tồn tại");
        }

        if (request.getEmail() != null && !request.getEmail().trim().isEmpty() && userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã tồn tại");
        }

        Role role = roleRepository
                .findByName("CUSTOMER")
                .orElseThrow(() -> new RuntimeException("Vai trò CUSTOMER không tồn tại"));

        User user = User.builder()
                .fullName(request.getFullName())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        java.util.Optional<Customer> existingCustomerOpt = customerRepository.findByPhone(request.getPhone());
        Customer customer;
        if (existingCustomerOpt.isPresent()) {
            customer = existingCustomerOpt.get();
            if (customer.getUser() != null) {
                throw new RuntimeException("Số điện thoại này đã được đăng ký tài khoản");
            }
            customer.setUser(user);
            customer.setFullName(request.getFullName());
            if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
                customer.setEmail(request.getEmail());
            }
        } else {
            customer = Customer.builder()
                    .fullName(request.getFullName())
                    .phone(request.getPhone())
                    .email(request.getEmail())
                    .user(user)
                    .build();
        }

        user.setCustomer(customer);
        customerRepository.save(customer);

        return "Đăng ký thành công";
    }

    public List<UserResponse> getAll(String keyword, Integer page, Integer size) {
        if (page == null || size == null) {
            List<User> list;
            if (keyword != null && !keyword.trim().isEmpty()) {
                list = userRepository.searchAllByKeyword(keyword);
            } else {
                list = userRepository.findAll();
            }
            return list.stream().map(this::mapToResponse).toList();
        }

        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size);
        org.springframework.data.domain.Page<User> userPage;
        if (keyword != null && !keyword.trim().isEmpty()) {
            userPage = userRepository.search(keyword, pageable);
        } else {
            userPage = userRepository.findAll(pageable);
        }
        return userPage.getContent().stream().map(this::mapToResponse).toList();
    }

    public UserResponse getById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToResponse(user);
    }

    public UserResponse create(UserRequest request) {
        if (request.getRoleId() == null) {
            throw new RuntimeException("Role ID is required");
        }
        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new RuntimeException("Role not found"));

        User user = User.builder()
                .fullName(request.getFullName())
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        if (role.getName().equals("CUSTOMER")) {
            java.util.Optional<Customer> existingCustomerOpt = customerRepository.findByPhone(request.getPhone());
            Customer customer;
            if (existingCustomerOpt.isPresent()) {
                customer = existingCustomerOpt.get();
                if (customer.getUser() != null) {
                    throw new RuntimeException("Số điện thoại này đã được đăng ký tài khoản");
                }
                customer.setUser(user);
                customer.setFullName(request.getFullName());
                if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
                    customer.setEmail(request.getEmail());
                }
                if (request.getAddress() != null && !request.getAddress().trim().isEmpty()) {
                    customer.setAddress(request.getAddress());
                }
            } else {
                customer = Customer.builder()
                        .fullName(request.getFullName())
                        .email(request.getEmail())
                        .phone(request.getPhone())
                        .address(request.getAddress())
                        .user(user)
                        .build();
            }
            user.setCustomer(customer);
        }

        user = userRepository.save(user);

        return mapToResponse(user);
    }

    public UserResponse update(Long id, UserRequest request) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Role role = user.getRole();
        if (request.getRoleId() != null) {
            role = roleRepository.findById(request.getRoleId())
                    .orElseThrow(() -> new RuntimeException("Role not found"));
        }

        user.setFullName(request.getFullName());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setRole(role);

        if (user.getCustomer() != null) {
            user.getCustomer().setFullName(request.getFullName());
            user.getCustomer().setEmail(request.getEmail());
            user.getCustomer().setPhone(request.getPhone());
            user.getCustomer().setAddress(request.getAddress());
        } else if (role.getName().equals("CUSTOMER")) {
            Customer customer = Customer.builder()
                    .fullName(request.getFullName())
                    .email(request.getEmail())
                    .phone(request.getPhone())
                    .address(request.getAddress())
                    .user(user)
                    .build();
            user.setCustomer(customer);
        }

        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(request.getPassword()));
        }

        userRepository.save(user);

        return mapToResponse(user);
    }

    public void changePassword(Long id, ChangePasswordRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new RuntimeException("Mật khẩu cũ không chính xác");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public void delete(Long id) {
        if (!userRepository.existsById(id)) {
            throw new RuntimeException("User not found");
        }
        userRepository.deleteById(id);
    }
}