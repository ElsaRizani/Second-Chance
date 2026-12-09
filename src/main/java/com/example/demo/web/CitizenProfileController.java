package com.example.demo.web;

import java.util.List;

import com.example.demo.application.CitizenProfileService;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/citizens")
public class CitizenProfileController {

        private final CitizenProfileService citizenProfileService;
        private final UserRepository userRepository;

        public CitizenProfileController(
                        CitizenProfileService citizenProfileService,
                        UserRepository userRepository) {
                this.citizenProfileService = citizenProfileService;
                this.userRepository = userRepository;
        }

        @PostMapping("/register")
        public ResponseEntity<CitizenProfileResponse> registerCitizen(
                        @RequestBody CitizenProfileRequest request) {
                CitizenProfileEntity profile = citizenProfileService.registerCitizen(
                                request.email(),
                                request.password(),
                                request.fullName(),
                                request.address(),
                                request.phone());

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(CitizenProfileResponse.fromEntity(profile));
        }

        @PreAuthorize("hasRole('ADMIN')")
        @PostMapping
        public ResponseEntity<CitizenProfileResponse> createCitizenByAdmin(
                        Authentication authentication,
                        @RequestBody CitizenProfileRequest request) {
                CitizenProfileEntity profile = citizenProfileService.createCitizenByAdmin(
                                currentUserId(authentication),
                                request.email(),
                                request.password(),
                                request.fullName(),
                                request.address(),
                                request.phone());

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(CitizenProfileResponse.fromEntity(profile));
        }

        @PreAuthorize("hasRole('ADMIN')")
        @GetMapping
        public ResponseEntity<List<CitizenProfileResponse>> getAllCitizens(
                        Authentication authentication) {
                List<CitizenProfileResponse> responses = citizenProfileService
                                .getAllCitizens(currentUserId(authentication))
                                .stream()
                                .map(CitizenProfileResponse::fromEntity)
                                .toList();

                return ResponseEntity.ok(responses);
        }

        @GetMapping("/me")
        public ResponseEntity<CitizenProfileResponse> getMyProfile(
                        Authentication authentication) {
                CitizenProfileEntity profile = citizenProfileService.getMyProfile(currentUserId(authentication));

                return ResponseEntity.ok(CitizenProfileResponse.fromEntity(profile));
        }

        @GetMapping("/{id}")
        public ResponseEntity<CitizenProfileResponse> getCitizenById(
                        Authentication authentication,
                        @PathVariable Long id) {
                CitizenProfileEntity profile = citizenProfileService.getCitizenById(id, currentUserId(authentication));

                return ResponseEntity.ok(CitizenProfileResponse.fromEntity(profile));
        }

        @PutMapping("/{id}")
        public ResponseEntity<CitizenProfileResponse> updateCitizen(
                        Authentication authentication,
                        @PathVariable Long id,
                        @RequestBody CitizenProfileRequest request) {
                CitizenProfileEntity updatedProfile = citizenProfileService.updateCitizenProfile(
                                id,
                                currentUserId(authentication),
                                request.fullName(),
                                request.address(),
                                request.phone());

                return ResponseEntity.ok(CitizenProfileResponse.fromEntity(updatedProfile));
        }

        @PreAuthorize("hasRole('ADMIN')")
        @DeleteMapping("/{id}")
        public ResponseEntity<String> deleteCitizen(
                        Authentication authentication,
                        @PathVariable Long id) {
                citizenProfileService.deleteCitizen(id, currentUserId(authentication));

                return ResponseEntity.ok("Qytetari dhe llogaria e tij u fshinë me sukses.");
        }

        private Long currentUserId(Authentication authentication) {
                return userRepository.findByEmail(authentication.getName())
                                .map(UserEntity::getId)
                                .orElseThrow(() -> new IllegalStateException(
                                                "Authenticated user no longer exists."));
        }
}