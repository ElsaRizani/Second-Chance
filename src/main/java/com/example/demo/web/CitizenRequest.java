package com.example.demo.web;

public record CitizenRequest(
        String email,
        String passwordHash,
        String fullName,
        String address,
        String phone,
        String personalId
) {}