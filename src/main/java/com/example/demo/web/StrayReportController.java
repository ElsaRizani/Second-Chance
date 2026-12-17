package com.example.demo.web;

import com.example.demo.application.AccessControlService;
import com.example.demo.application.StrayReportService;
import com.example.demo.infrastructure.PhotoStorage;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;

import java.util.List;

@RestController
@RequestMapping("/api/stray-reports")
public class StrayReportController {

        private final StrayReportService strayReportService;

        private final UserRepository userRepository;

        private final PhotoStorage photoStorage;

        private final AccessControlService accessControlService;

        public StrayReportController(
                        StrayReportService strayReportService,
                        UserRepository userRepository,
                        PhotoStorage photoStorage,
                        AccessControlService accessControlService) {
                this.strayReportService = strayReportService;
                this.userRepository = userRepository;
                this.photoStorage = photoStorage;
                this.accessControlService = accessControlService;
        }

        @PostMapping
        public ResponseEntity<String> createStrayReport(
                        Authentication authentication,
                        @RequestBody StrayReportRequest request) {

                Long currentUserId = authentication == null
                                || !authentication.isAuthenticated()
                                || authentication instanceof AnonymousAuthenticationToken
                                                ? null
                                                : userRepository.findByEmail(authentication.getName())
                                                                .map(UserEntity::getId)
                                                                .orElseThrow(() -> new IllegalStateException(
                                                                                "Authenticated user no longer exists."));

                strayReportService.createStrayReport(
                                currentUserId,
                                request.location(),
                                request.description(),
                                request.color(),
                                request.photoURL());

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body("Raportimi per qenin endacak u krijua me sukses.");
        }

        @PostMapping(value = "/with-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
        public ResponseEntity<String> createStrayReportWithPhoto(
                        Authentication authentication,
                        @RequestParam("location") String location,
                        @RequestParam("description") String description,
                        @RequestParam("color") String color,
                        @RequestPart(value = "photo", required = false) MultipartFile photo) {

                Long currentUserId = authentication == null
                                || !authentication.isAuthenticated()
                                || authentication instanceof AnonymousAuthenticationToken
                                                ? null
                                                : userRepository.findByEmail(authentication.getName())
                                                                .map(UserEntity::getId)
                                                                .orElseThrow(() -> new IllegalStateException(
                                                                                "Authenticated user no longer exists."));

                String photoURL = photoStorage.saveStrayPhoto(photo);

                strayReportService.createStrayReport(
                                currentUserId,
                                location,
                                description,
                                color,
                                photoURL);

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body("Raportimi per qenin endacak u krijua me sukses.");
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
                                request.photoURL());

                return ResponseEntity.ok("Raportimi u përditësua me sukses.");
        }

        @PutMapping(value = "/my/{reportId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
        public ResponseEntity<String> updateMyStrayReport(
                        Authentication authentication,
                        @PathVariable Long reportId,
                        @RequestParam("location") String location,
                        @RequestParam("description") String description,
                        @RequestParam("color") String color,
                        @RequestParam(value = "removePhoto", defaultValue = "false") boolean removePhoto,
                        @RequestPart(value = "photo", required = false) MultipartFile photo) {

                Long currentUserId = accessControlService.currentUserId(authentication);

                String newPhotoURL = photoStorage.saveStrayPhoto(photo);
                String oldPhotoURL;
                try {
                        oldPhotoURL = strayReportService.updateMyStrayReport(
                                        reportId,
                                        currentUserId,
                                        location,
                                        description,
                                        color,
                                        newPhotoURL,
                                        removePhoto);
                } catch (RuntimeException e) {
                        photoStorage.deleteStrayPhoto(newPhotoURL);
                        throw e;
                }

                photoStorage.deleteStrayPhoto(oldPhotoURL);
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

        @DeleteMapping("/my/{reportId}")
        public ResponseEntity<String> deleteMyStrayReport(
                        Authentication authentication,
                        @PathVariable Long reportId) {

                Long currentUserId = accessControlService.currentUserId(authentication);
                String photoURL = strayReportService.deleteMyStrayReport(reportId, currentUserId);
                photoStorage.deleteStrayPhoto(photoURL);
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