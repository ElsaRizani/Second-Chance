package com.example.demo.web;

import com.example.demo.application.CaptureRecordService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/capture-records")
public class CaptureRecordController {

    private final CaptureRecordService captureRecordService;

    public CaptureRecordController(CaptureRecordService captureRecordService) {
        this.captureRecordService = captureRecordService;
    }

    @PostMapping
    public ResponseEntity<String> createCaptureRecord(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody CaptureRecordRequest request) {
        captureRecordService.createCaptureRecord(
                currentUserId,
                request.strayReportId(),
                request.captureDate()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Capture record u krijua me sukses.");
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateCaptureRecord(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id,
            @RequestBody CaptureRecordRequest request) {
        captureRecordService.updateCaptureRecord(
                currentUserId,
                id,
                request.strayReportId(),
                request.captureDate()
        );
        return ResponseEntity.ok("Capture record u përditësua me sukses.");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCaptureRecord(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        captureRecordService.deleteCaptureRecord(currentUserId, id);
        return ResponseEntity.ok("Capture record u fshi me sukses.");
    }

    @GetMapping
    public ResponseEntity<List<CaptureRecordResponse>> getAllCaptureRecords(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<CaptureRecordResponse> responses = captureRecordService.getAllCaptureRecords(currentUserId)
                .stream()
                .map(CaptureRecordResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CaptureRecordResponse> getCaptureRecordById(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        CaptureRecordResponse response = CaptureRecordResponse.fromEntity(
                captureRecordService.getCaptureRecordById(currentUserId, id)
        );
        return ResponseEntity.ok(response);
    }
}