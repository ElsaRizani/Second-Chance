package com.example.demo.web;

import com.example.demo.application.StrayReportService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/stray-reports")
public class StrayReportController {

    private final StrayReportService strayReportService;

    public StrayReportController(StrayReportService strayReportService) {
        this.strayReportService = strayReportService;
    }

    @PostMapping
    public ResponseEntity<String> createStrayReport(
            @RequestHeader(value = "X-User-Id", required = false) Long currentUserId,
            @RequestBody StrayReportRequest request) {

        strayReportService.createStrayReport(
                currentUserId,
                request.location(),
                request.description(),
                request.color(),
                request.photoURL()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Raportimi për qenin endacak u krijua me sukses.");
    }

    @PutMapping("/{reportId}")
    public ResponseEntity<String> updateStrayReport(
            @PathVariable Long reportId,
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody StrayReportRequest request) {

        strayReportService.updateStrayReport(
                reportId,
                currentUserId,
                request.location(),
                request.description(),
                request.color(),
                request.photoURL()
        );

        return ResponseEntity.ok("Raportimi u përditësua me sukses.");
    }

    @PatchMapping("/{reportId}/status")
    public ResponseEntity<String> updateReportStatus(
            @PathVariable Long reportId,
            @RequestParam(required = false) String status,
            @RequestBody(required = false) StatusUpdateRequest body) {

        String newStatus = (status != null && !status.isBlank())
                ? status
                : (body != null ? body.status() : null);

        strayReportService.updateReportStatus(reportId, newStatus);
        return ResponseEntity.ok("Statusi i raportimit u ndryshua me sukses.");
    }

    @DeleteMapping("/{reportId}")
    public ResponseEntity<String> deleteStrayReport(
            @PathVariable Long reportId,
            @RequestHeader("X-User-Id") Long currentUserId) {

        strayReportService.deleteStrayReport(reportId, currentUserId);
        return ResponseEntity.ok("Raportimi u fshi me sukses.");
    }

    @GetMapping("/my")
    public ResponseEntity<List<StrayReportResponse>> getMyReports(
            @RequestHeader("X-User-Id") Long currentUserId) {

        List<StrayReportResponse> responses = strayReportService.getReportsByCurrentUser(currentUserId)
                .stream()
                .map(StrayReportResponse::fromEntity)
                .toList();

        return ResponseEntity.ok(responses);
    }

    @GetMapping
    public ResponseEntity<List<StrayReportResponse>> getAllStrayReports() {
        List<StrayReportResponse> responses = strayReportService.getAllStrayReports()
                .stream()
                .map(StrayReportResponse::fromEntity)
                .toList();

        return ResponseEntity.ok(responses);
    }
}