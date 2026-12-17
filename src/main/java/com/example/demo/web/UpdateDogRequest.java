package com.example.demo.web;

public record UpdateDogRequest(String name, String breed, int age, String health) {
}