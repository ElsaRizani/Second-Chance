package com.example.demo.web;

import com.example.demo.application.ShelterService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shelters")
public class ShelterController {

    private final ShelterService shelterService;

    public ShelterController(ShelterService shelterService) {
        this.shelterService = shelterService;
    }
    // Strehimorja e menaxherit te kycur
    @GetMapping("/my")
    public ResponseEntity<MyShelterResponse> getMyShelter(
            @RequestHeader("X-User-Id") Long currentUserId) {
        var shelter = shelterService.getMyShelter(currentUserId);
        long dogCount = shelterService.countDogsInShelter(shelter.getId());
        return ResponseEntity.ok(MyShelterResponse.fromEntity(shelter, dogCount));
    }
    
    @PostMapping
    public ResponseEntity<String> createShelter(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody ShelterRequest request) {
        shelterService.createShelter(
                currentUserId,
                request.name(),
                request.municipality(),
                request.capacity(),
                request.managerId()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Shelter-i u krijua me sukses.");
    }

    @PutMapping("/{id}")
    public ResponseEntity<String> updateShelter(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id,
            @RequestBody ShelterRequest request) {
        shelterService.updateShelter(
                id,
                currentUserId,
                request.name(),
                request.municipality(),
                request.capacity(),
                request.managerId()
        );
        return ResponseEntity.ok("Shelter-i u përditësua me sukses.");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteShelter(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        shelterService.deleteShelter(id, currentUserId);
        return ResponseEntity.ok("Shelter-i u fshi me sukses.");
    }

    @GetMapping
    public ResponseEntity<List<ShelterResponse>> getAllShelters(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<ShelterResponse> responses = shelterService.getAllShelters(currentUserId)
                .stream()
                .map(ShelterResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ShelterResponse> getShelterById(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        ShelterResponse response = ShelterResponse.fromEntity(
                shelterService.getShelterById(id, currentUserId)
        );
        return ResponseEntity.ok(response);
    }
}