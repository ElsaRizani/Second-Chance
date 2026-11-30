package com.example.demo.web;

import java.time.LocalDate;

public record CaptureRecordRequest(
        Long strayReportId,
        LocalDate captureDate
) {
}