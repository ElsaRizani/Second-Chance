package com.example.demo.web;

import com.example.demo.domain.RoleEnum;

public record UserRequest(
        String email,
        String passwordHash,
        RoleEnum role,
        String fullName
) {}
