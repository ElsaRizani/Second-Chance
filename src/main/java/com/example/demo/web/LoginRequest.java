package com.example.demo.web;

public record LoginRequest(
        String email,
        String password
) {
}