package com.example.demo.web;

import com.example.demo.infrastructure.StrayReportEntity;

public record StrayReportResponse(
        Long id,
        Long reporterId,
        String reporterName, // null kur raportimi vjen nga mysafiri
        String location,
        String description,
        String color,
        String photoURL,
        String status
) {
    public static StrayReportResponse fromEntity(StrayReportEntity entity) {
        Long reporterId = null;
        String reporterName = null;

        if (entity.getReporter() != null) {
            reporterId = entity.getReporter().getId();
            if (entity.getReporter().getUserid() != null) {
                reporterName = entity.getReporter().getUserid().getFullName();
            }
        }

        return new StrayReportResponse(
                entity.getId(),
                reporterId,
                reporterName,
                entity.getLocation(),
                entity.getDescription(),
                entity.getColor(),
                entity.getPhotoURL(),
                entity.getStatus()
        );
    }
}