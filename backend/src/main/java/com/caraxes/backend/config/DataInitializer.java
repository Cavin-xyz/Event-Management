package com.caraxes.backend.config;

import com.caraxes.backend.entity.User;
import com.caraxes.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed default admin if none exists
            if (userRepository.countByRole("admin") == 0) {
                User admin = User.builder()
                        .name("Admin User")
                        .email("admin@caraxes.com")
                        .phone("0000000000")
                        .department("Management")
                        .passwordHash(passwordEncoder.encode("admin123"))
                        .role("admin")
                        .build();
                userRepository.save(admin);
                System.out.println("Default Admin inserted.");
            }
        };
    }
}
