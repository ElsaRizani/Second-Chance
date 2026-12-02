package com.example.demo.web;

public record ToolRequest(
        String type,
        int quantity,
        Long shelterId
) {
}