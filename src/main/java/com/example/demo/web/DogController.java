package com.example.demo.web;

import com.example.demo.application.DogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController // i tregon spring boot se kjo klase merret me web requests dhe kthen text ose
                // JSON files
@RequestMapping("/api/dogs")
public class DogController {

    private final DogService dogService;

    public DogController(DogService dogService) {
        this.dogService = dogService;
    }

    // Lista publike e qenve (pa X-User-Id, e sheh edhe mysafiri)
    @GetMapping
    public List<DogResponse> getDogs() {
        return dogService.getPublicDogs()
                .stream()
                .map(DogResponse::fromEntity)
                .toList();
    }

    // Qente e strehimores se menaxherit te kycur
    @GetMapping("/my-shelter")
    public List<DogResponse> getDogsOfMyShelter(@RequestHeader("X-User-Id") Long currentUserId) {
        return dogService.getDogsOfMyShelter(currentUserId)
                .stream()
                .map(DogResponse::fromEntity)
                .toList();
    }

    // Menaxheri regjistron ne strehimoren e tij nje qen te kapur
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

    // Menaxheri regjistron ne strehimoren e tij nje qen te dorezuar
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
}