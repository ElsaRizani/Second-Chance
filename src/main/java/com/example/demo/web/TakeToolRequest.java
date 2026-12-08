package com.example.demo.web;

public record TakeToolRequest(
        Long toolId,
        int quantity
) {
}