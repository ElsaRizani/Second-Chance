package com.example.demo.application.dto;

public record StrayReportResponse(
        Long id,
        String location,
        String description,
        String color,
        String status,
        String photoURL,
        String reporterName) {
}