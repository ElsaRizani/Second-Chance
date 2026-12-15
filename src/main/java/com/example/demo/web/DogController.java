package com.example.demo.web;

import com.example.demo.application.DogProfilePdfService;
import com.example.demo.application.DogService;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dogs")
public class DogController {

    private final DogService dogService;
    private final DogProfilePdfService dogProfilePdfService;

    public DogController(DogService dogService, DogProfilePdfService dogProfilePdfService) {
        this.dogService = dogService;
        this.dogProfilePdfService = dogProfilePdfService;
    }

    @GetMapping
    public List<DogResponse> getDogs() {
        return dogService.getPublicDogs()
                .stream()
                .map(DogResponse::fromEntity)
                .toList();
    }

    @GetMapping("/my-shelter")
    public List<DogResponse> getDogsOfMyShelter(@RequestHeader("X-User-Id") Long currentUserId) {
        return dogService.getDogsOfMyShelter(currentUserId)
                .stream()
                .map(DogResponse::fromEntity)
                .toList();
    }

    @PostMapping("/my-shelter/capture")
    public ResponseEntity<Long> registerCapturedDog(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody RegisterCapturedDogRequest request) {
        Long dogId = dogService.registerCapturedDogInMyShelter(
                currentUserId,
                request.name(),
                request.breed(),
                request.age(),
                request.health(),
                request.captureId());
        return ResponseEntity.status(HttpStatus.CREATED).body(dogId);
    }

    @PostMapping("/my-shelter/surrender")
    public ResponseEntity<Long> registerSurrenderedDog(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody RegisterSurrenderedDogRequest request) {
        Long dogId = dogService.registerSurrenderedDogInMyShelter(
                currentUserId,
                request.name(),
                request.breed(),
                request.age(),
                request.health(),
                request.surrenderId());
        return ResponseEntity.status(HttpStatus.CREATED).body(dogId);
    }

    @PostMapping("/capture")
    public Long registerFromCapture(@RequestBody CaptureRequest request) {
        return dogService.registerDogFromCapture(
                request.name(),
                request.breed(),
                request.age(),
                request.health(),
                request.shelterId(),
                request.captureId());
    }

    @PostMapping("/surrender")
    public Long registerFromSurrender(@RequestBody SurrenderDogRequest request) {
        return dogService.registerDogFromSurrender(
                request.name(),
                request.breed(),
                request.age(),
                request.health(),
                request.shelterId(),
                request.surrenderId());
    }

    @PostMapping("/{dogId}/photo")
    public String addPhoto(
            @PathVariable Long dogId,
            @RequestBody DogPhotoRequest request) {
        dogService.addPhoto(dogId, request.url(), request.isPrimary());
        return "Foto u shtua me sukses per qenin me ID: " + dogId;
    }

    @PostMapping
    public ResponseEntity<Long> createDogByAdmin(
            @RequestHeader("X-User-Id") Long currentUserId,
            @RequestBody AdminCreateDogRequest request) {
        Long dogId = dogService.createDogByAdmin(
                currentUserId,
                request.name(),
                request.breed(),
                request.age(),
                request.health(),
                request.shelterId());
        return ResponseEntity.status(HttpStatus.CREATED).body(dogId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDog(@PathVariable Long id) {
        try {
            dogService.deleteDog(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDogById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(dogService.getDogResponseById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(java.util.Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{id}/profile/pdf")
    public ResponseEntity<?> downloadDogProfilePdf(@PathVariable Long id) {
        try {
            byte[] pdfBytes = dogProfilePdfService.generateDogProfilePdf(id);
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "dosja-qenit-" + id + ".pdf");
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(java.util.Map.of("message", e.getMessage()));
        }
    }
}