package com.example.demo.web;

public record ShelterRequest(
        String name,
        String municipality,
        int capacity,
        Long managerId
) {
}