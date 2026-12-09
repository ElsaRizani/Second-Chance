package com.example.demo.web;

public record RegisterCapturedDogRequest(
        Long captureId,
        String name,
        String breed,
        int age,
        String health
) {
}