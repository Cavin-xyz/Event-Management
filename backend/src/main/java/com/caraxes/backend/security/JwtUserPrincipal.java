package com.caraxes.backend.security;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class JwtUserPrincipal {
    private Long id;
    private String name;
    private String email;
    private String role;
}
