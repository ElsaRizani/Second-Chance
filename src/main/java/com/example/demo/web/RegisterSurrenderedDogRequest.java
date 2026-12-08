package com.example.demo.web;

public record RegisterSurrenderedDogRequest(
        Long surrenderId,
        String name,
        String breed,
        int age,
        String health
) {
}