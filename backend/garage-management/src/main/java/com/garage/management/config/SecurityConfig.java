package com.garage.management.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authenticationProvider(authenticationProvider())
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(authenticationEntryPoint())
                        .accessDeniedHandler(accessDeniedHandler())
                )
                .authorizeHttpRequests(auth -> auth
                        // Swagger & Open API
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // Auth, Payment & AI endpoints
                        .requestMatchers("/api/auth/**", "/api/payment/**", "/api/ai/chat", "/api/ai/chat/**").permitAll()

                        // GET Users is allowed for all roles (to select technician in Repair Orders)
                        .requestMatchers(HttpMethod.GET, "/api/users", "/api/users/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "TECHNICIAN", "CUSTOMER")
                        
                        // Allow PUT operations for all roles (updating own profile or password)
                        .requestMatchers(HttpMethod.PUT, "/api/users", "/api/users/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "TECHNICIAN", "CUSTOMER")
                        
                        // Other User/Role operations are ADMIN only
                        .requestMatchers("/api/users/**", "/api/roles/**").hasRole("ADMIN")

                        // ADMIN & MANAGER Roles
                        .requestMatchers(
                                "/api/dashboard/**"
                        ).hasAnyRole("ADMIN", "MANAGER")

                        // GET Services, Categories, and Brands are public (allowed for unauthenticated users to browse landing page)
                        .requestMatchers(HttpMethod.GET, 
                                "/api/services/**", "/api/service-categories/**", "/api/vehicle-brands/**", "/api/banners/**", "/api/promotions/**",
                                "/api/news", "/api/news/**", "/api/news-categories", "/api/news-categories/**"
                        ).permitAll()

                        // Allow anyone to POST appointments, vehicles, and customers (Guest booking)
                        .requestMatchers(HttpMethod.POST, "/api/appointments", "/api/appointments/**", "/api/vehicles", "/api/vehicles/**", "/api/customers", "/api/customers/**").permitAll()

                        // Allow anyone to PUT appointments (Guest cancellation and edit)
                        .requestMatchers(HttpMethod.PUT, "/api/appointments", "/api/appointments/**").permitAll()

                        // GET Vehicles is allowed for all authenticated roles
                        .requestMatchers(HttpMethod.GET, "/api/vehicles", "/api/vehicles/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "TECHNICIAN", "CUSTOMER")

                        // GET Appointments is allowed publicly to let guests check their booking status
                        .requestMatchers(HttpMethod.GET, "/api/appointments", "/api/appointments/**").permitAll()

                        // ADMIN, MANAGER, STAFF and CUSTOMER can modify vehicles and appointments
                        .requestMatchers(HttpMethod.POST, "/api/vehicles", "/api/vehicles/**", "/api/appointments", "/api/appointments/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "CUSTOMER")
                        .requestMatchers(HttpMethod.PUT, "/api/vehicles", "/api/vehicles/**", "/api/appointments", "/api/appointments/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "CUSTOMER")

                        // CUSTOMER can view and create invoices (submit payment request)
                        .requestMatchers(HttpMethod.GET, "/api/invoices/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "CUSTOMER")
                        .requestMatchers(HttpMethod.POST, "/api/invoices", "/api/invoices/**").hasAnyRole("ADMIN", "MANAGER", "STAFF", "CUSTOMER")

                        // ADMIN & MANAGER & STAFF Roles (modifying operations or other resources)
                        .requestMatchers(
                                "/api/customers/**",
                                "/api/vehicles/**",
                                "/api/vehicle-brands/**",
                                "/api/services/**",
                                "/api/service-categories/**",
                                "/api/invoices/**",
                                "/api/appointments/**",
                                "/api/banners/**",
                                "/api/promotions/**",
                                "/api/news",
                                "/api/news/**",
                                "/api/news-categories",
                                "/api/news-categories/**"
                        ).hasAnyRole("ADMIN", "MANAGER", "STAFF")

                        // GET Parts, Repair Orders, and their sub-resources are public (allows guest repair tracking)
                        .requestMatchers(HttpMethod.GET, "/api/parts/**", "/api/repair-orders/**", "/api/repair-order-services/**", "/api/repair-order-parts/**").permitAll()

                        // ADMIN & MANAGER & TECHNICIAN Roles (parts write/edit)
                        .requestMatchers(
                                "/api/parts/**"
                        ).hasAnyRole("ADMIN", "MANAGER", "TECHNICIAN")

                        // Allow CUSTOMER to submit repair orders and selected services (Booking)
                        .requestMatchers(HttpMethod.POST, 
                                "/api/repair-orders", "/api/repair-orders/**", 
                                "/api/repair-order-services", "/api/repair-order-services/**"
                        ).hasAnyRole("ADMIN", "MANAGER", "STAFF", "TECHNICIAN", "CUSTOMER")

                        // ADMIN & MANAGER & STAFF & TECHNICIAN Roles (Repair Orders modify operations)
                        .requestMatchers(
                                "/api/repair-orders/**",
                                "/api/repair-order-services/**",
                                "/api/repair-order-parts/**"
                        ).hasAnyRole("ADMIN", "MANAGER", "STAFF", "TECHNICIAN")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AccessDeniedHandler accessDeniedHandler() {
        return (request, response, accessDeniedException) -> {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"status\": 403, \"message\": \"Access denied\"}");
        };
    }

    @Bean
    public org.springframework.security.web.AuthenticationEntryPoint authenticationEntryPoint() {
        return (request, response, authException) -> {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write("{\"status\": 401, \"message\": \"Unauthorized\"}");
        };
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder);
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}