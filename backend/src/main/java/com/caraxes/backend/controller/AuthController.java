package com.caraxes.backend.controller;

import com.caraxes.backend.dto.*;
import com.caraxes.backend.entity.User;
import com.caraxes.backend.repository.UserRepository;
import com.caraxes.backend.security.JwtTokenProvider;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest req) {
        if (req.getName() == null || req.getEmail() == null || req.getPassword() == null
                || req.getPhone() == null || req.getDepartment() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("All fields required"));
        }

        if (userRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email already registered"));
        }

        User user = User.builder()
                .name(req.getName())
                .email(req.getEmail())
                .phone(req.getPhone())
                .department(req.getDepartment())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .role("user")
                .build();

        userRepository.save(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Registration successful. You can log in now."));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (req.getEmail() == null || req.getPassword() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email and password required"));
        }

        Optional<User> optUser = userRepository.findByEmail(req.getEmail());
        if (optUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Invalid credentials"));
        }

        User user = optUser.get();
        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error("Invalid credentials"));
        }

        String token = jwtTokenProvider.generateToken(user.getId(), user.getRole(), user.getName(), user.getEmail());

        AuthResponse response = AuthResponse.builder()
                .success(true)
                .token(token)
                .user(AuthResponse.UserDto.builder()
                        .id(user.getId())
                        .name(user.getName())
                        .role(user.getRole())
                        .email(user.getEmail())
                        .phone(user.getPhone())
                        .department(user.getDepartment())
                        .build())
                .build();

        return ResponseEntity.ok(response);
    }
}
