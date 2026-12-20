package com.example.demo.web;

import com.example.demo.application.SurrenderRecordService;
import com.example.demo.application.VeterinaryService;
import com.example.demo.application.dto.PendingSurrenderResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/surrender-records")
public class SurrenderRecordController {

    private final SurrenderRecordService surrenderRecordService;
    private final VeterinaryService veterinaryService;

    public SurrenderRecordController(SurrenderRecordService surrenderRecordService, VeterinaryService veterinaryService) {
        this.surrenderRecordService = surrenderRecordService;
        this.veterinaryService = veterinaryService;
    }

    @PostMapping
    public ResponseEntity<String> createSurrenderRecord(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody SurrenderRecordRequest request) {
        surrenderRecordService.createSurrenderRecord(
                currentUserId,
                request.name(),
                request.lastName(),
                request.reason(),
                LocalDate.now()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Regjistrimi i dorëzimit u krijua me sukses.");
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateSurrenderRecord(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id,
            @RequestBody SurrenderRecordRequest request) {
        LocalDate dateToUse = request.surrenderDate() != null ? request.surrenderDate() : LocalDate.now();
        surrenderRecordService.updateSurrenderRecord(
                id,
                currentUserId,
                request.name(),
                request.lastName(),
                request.reason(),
                dateToUse
        );
        return ResponseEntity.ok("Regjistrimi i dorëzimit u përditësua me sukses.");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteSurrenderRecord(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        surrenderRecordService.deleteSurrenderRecord(id, currentUserId);
        return ResponseEntity.ok("Regjistrimi i dorëzimit u fshi me sukses.");
    }

    @GetMapping
    public ResponseEntity<List<SurrenderRecordResponse>> getAllSurrenderRecords(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<SurrenderRecordResponse> responses = surrenderRecordService.getAllSurrenderRecords(currentUserId)
                .stream()
                .map(SurrenderRecordResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/my")
    public ResponseEntity<List<SurrenderRecordResponse>> getMySurrenderRecords(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<SurrenderRecordResponse> responses = surrenderRecordService.getSurrenderRecordsByCurrentUser(currentUserId)
                .stream()
                .map(SurrenderRecordResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }
    @GetMapping("/pending-veterinary")
public List<PendingSurrenderResponse> getPendingSurrenders() {
    return veterinaryService.getPendingSurrenders();
}

    //  Dorezimet e qytetarit me statusin (ne pritje / pranuar ne strehimore)
    @GetMapping("/my/status")
    public ResponseEntity<List<MySurrenderResponse>> getMySurrendersWithStatus(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<MySurrenderResponse> responses = surrenderRecordService.getMySurrendersWithStatus(currentUserId)
                .stream()
                .map(MySurrenderResponse::from)
                .toList();
        return ResponseEntity.ok(responses);
    }
}