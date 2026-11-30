package com.example.demo.web;

import com.example.demo.infrastructure.CaptureRecordEntity;
import java.time.LocalDate;

public record CaptureRecordResponse(
        Long id,
        Long strayReportId,
        String strayReportLocation,
        Long recordedByUserId,
        LocalDate captureDate
) {
    public static CaptureRecordResponse fromEntity(CaptureRecordEntity entity) {
        Long reportId = entity.getStrayReport() != null ? entity.getStrayReport().getId() : null;
        String location = entity.getStrayReport() != null ? entity.getStrayReport().getLocation() : null;
        Long userId = entity.getRecordedBy() != null ? entity.getRecordedBy().getId() : null;

        return new CaptureRecordResponse(
                entity.getId(),
                reportId,
                location,
                userId,
                entity.getCaptureDate()
        );
    }
}