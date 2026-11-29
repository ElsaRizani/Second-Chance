package com.example.demo.web;

import com.example.demo.infrastructure.StrayReportEntity;

public record StrayReportResponse(
        Long id,
        Long reporterId,
        String location,
        String description,
        String color,
        String photoURL,
        String status
) {
    public static StrayReportResponse fromEntity(StrayReportEntity entity) {
        Long reporterId = entity.getReporter() != null ? entity.getReporter().getId() : null;
        return new StrayReportResponse(
                entity.getId(),
                reporterId,
                entity.getLocation(),
                entity.getDescription(),
                entity.getColor(),
                entity.getPhotoURL(),
                entity.getStatus()
        );
    }
}