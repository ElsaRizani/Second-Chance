package com.example.demo.application.dto;

public record ShelterResponse(
        Long id,
        String name,
        String municipality,
        int capacity,
        String managerName,
        long dogCount) {
}