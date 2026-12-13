package com.example.demo.application.dto;

public record SurrenderRecordResponse(
        Long id,
        String name,
        String lastName,
        String reason,
        String status) {
}