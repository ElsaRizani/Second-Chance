package com.example.demo.application.dto;

public record DogResponse(
        Long id,
        String name,
        String breed,
        int estimatedAge,
        String healthCondition,
        String status,
        Long shelterId,
        String shelterName) {
}