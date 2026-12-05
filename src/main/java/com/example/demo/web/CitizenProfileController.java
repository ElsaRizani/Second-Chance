package com.example.demo.web;

import com.example.demo.application.CitizenProfileService;
import com.example.demo.infrastructure.CitizenProfileEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/citizens")
public class CitizenProfileController {

    private final CitizenProfileService citizenProfileService;

    public CitizenProfileController(CitizenProfileService citizenProfileService) {
        this.citizenProfileService = citizenProfileService;
    }

    // 1. Regjistrim publik per qytetaret (pa nevoje te X-User-Id)
    @PostMapping("/register")
    public ResponseEntity<CitizenProfileResponse> registerCitizen(@RequestBody CitizenProfileRequest request) {
        CitizenProfileEntity profile = citizenProfileService.registerCitizen(
                request.email(),
                request.password(),
                request.fullName(),
                request.address(),
                request.phone(),
                request.personalId()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CitizenProfileResponse.fromEntity(profile));
    }

    // 2. Krijim nga Paneli i Adminit (Vetem ADMIN)
    @PostMapping
    public ResponseEntity<CitizenProfileResponse> createCitizenByAdmin(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody CitizenProfileRequest request) {
        CitizenProfileEntity profile = citizenProfileService.createCitizenByAdmin(
                currentUserId,
                request.email(),
                request.password(),
                request.fullName(),
                request.address(),
                request.phone(),
                request.personalId()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CitizenProfileResponse.fromEntity(profile));
    }

    // 3. Leximi i te gjithe qytetareve (Vetem ADMIN)
    @GetMapping
    public ResponseEntity<List<CitizenProfileResponse>> getAllCitizens(
            @RequestHeader("X-User-Id") Long currentUserId) {
        List<CitizenProfileResponse> responses = citizenProfileService.getAllCitizens(currentUserId)
                .stream()
                .map(CitizenProfileResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    // 4. Leximi i profilit tim nga qytetari i kyçur
    @GetMapping("/me")
    public ResponseEntity<CitizenProfileResponse> getMyProfile(
            @RequestHeader("X-User-Id") Long currentUserId) {
        CitizenProfileEntity profile = citizenProfileService.getMyProfile(currentUserId);
        return ResponseEntity.ok(CitizenProfileResponse.fromEntity(profile));
    }

    // 5. Leximi sipas ID te profilit (Admin ose vete qytetari)
    @GetMapping("/{id}")
    public ResponseEntity<CitizenProfileResponse> getCitizenById(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        CitizenProfileEntity profile = citizenProfileService.getCitizenById(id, currentUserId);
        return ResponseEntity.ok(CitizenProfileResponse.fromEntity(profile));
    }

    // 6. Perditesimi i profilit (Admin ose vete qytetari)
    @PutMapping("/{id}")
    public ResponseEntity<CitizenProfileResponse> updateCitizen(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id,
            @RequestBody CitizenProfileRequest request) {
        CitizenProfileEntity updatedProfile = citizenProfileService.updateCitizenProfile(
                id,
                currentUserId,
                request.fullName(),
                request.address(),
                request.phone(),
                request.personalId()
        );
        return ResponseEntity.ok(CitizenProfileResponse.fromEntity(updatedProfile));
    }

    // 7. Fshirja e qytetarit (Vetem ADMIN)
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCitizen(
            @RequestHeader("X-User-Id") Long currentUserId,
            @PathVariable Long id) {
        citizenProfileService.deleteCitizen(id, currentUserId);
        return ResponseEntity.ok("Qytetari dhe llogaria e tij u fshinë me sukses.");
    }
}