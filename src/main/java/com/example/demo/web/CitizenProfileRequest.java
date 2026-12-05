package com.example.demo.web;

public record CitizenProfileRequest(
        String email,
        String password,
        String fullName,
        String address,
        String phone,
        String personalId
) {
}