package com.example.demo.application.dto;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String role,
        String jobTitle) {
}