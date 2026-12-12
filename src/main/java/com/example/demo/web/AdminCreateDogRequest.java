package com.example.demo.web;

public record AdminCreateDogRequest(
        String name,
        String breed,
        int age,
        String health,
        Long shelterId) {
}