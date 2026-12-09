package com.example.demo.web;

import com.example.demo.infrastructure.UserEntity;

public record LoginResponse(
        Long id,
        String email,
        String fullName,
        String role,
        String jobTitle 
) {
    public static LoginResponse fromEntity(UserEntity user) {
        return fromEntity(user, null);
    }

    public static LoginResponse fromEntity(UserEntity user, String jobTitle) {
        return new LoginResponse(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole() != null ? user.getRole().name() : null,
                jobTitle
        );
    }
}