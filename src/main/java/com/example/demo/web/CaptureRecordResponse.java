package com.example.demo.web;

import com.example.demo.infrastructure.CaptureRecordEntity;
import java.time.LocalDate;

public record CaptureRecordResponse(
        Long id,
        Long strayReportId,
        String strayReportLocation,
        String strayReportColor,
        String strayReportPhotoURL,
        Long recordedByUserId,
        String recordedByName,
        LocalDate captureDate
) {
    public static CaptureRecordResponse fromEntity(CaptureRecordEntity entity) {
        var report = entity.getStrayReport();
        var recordedBy = entity.getRecordedBy();

        return new CaptureRecordResponse(
                entity.getId(),
                report != null ? report.getId() : null,
                report != null ? report.getLocation() : null,
                report != null ? report.getColor() : null,
                report != null ? report.getPhotoURL() : null,
                recordedBy != null ? recordedBy.getId() : null,
                recordedBy != null ? recordedBy.getFullName() : null,
                entity.getCaptureDate()
        );
    }
}