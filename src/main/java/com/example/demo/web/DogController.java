package com.example.demo.web;

import com.example.demo.application.dto.DogPhotoResponse;
import com.example.demo.application.DogProfilePdfService;
import com.example.demo.application.DogService;
import com.example.demo.application.dto.DogResponse;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/dogs")
public class DogController {

    private final DogService dogService;
    private final DogProfilePdfService dogProfilePdfService;

    private static final String UPLOAD_DIR = "uploads";

    public DogController(DogService dogService, DogProfilePdfService dogProfilePdfService) {
        this.dogService = dogService;
        this.dogProfilePdfService = dogProfilePdfService;
    }

    @GetMapping
    public List<DogResponse> getDogs() {
        return dogService.getAllDogsForFrontend();
    }

    @GetMapping("/my-shelter")
    public List<DogResponse> getDogsOfMyShelter(@RequestHeader("X-User-Id") Long currentUserId) {
        return dogService.getDogsOfMyShelter(currentUserId)
                .stream()
                .map(dog -> dogService.getDogResponseById(dog.getId()))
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

    @PostMapping(value = "/{dogId}/photos/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadPhoto(
            @PathVariable Long dogId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "isPrimary", defaultValue = "false") boolean isPrimary) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "File është bosh."));
            }

            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest().body(Map.of("message", "Lejohen vetëm imazhe."));
            }

            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "photo";
            String extension = "";
            int dot = original.lastIndexOf('.');
            if (dot >= 0) {
                extension = original.substring(dot);
            }
            String fileName = UUID.randomUUID() + extension;
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath);

            String url = "/uploads/" + fileName;
            dogService.addPhoto(dogId, url, isPrimary);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "message", "Foto u ngarkua me sukses.",
                    "url", url));
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Gabim gjatë ruajtjes së fotos: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{dogId}/photos")
    public List<DogPhotoResponse> getDogPhotos(@PathVariable Long dogId) {
        return dogService.getDogPhotos(dogId);
    }

    @PatchMapping("/{dogId}/photos/{photoId}/primary")
    public ResponseEntity<?> setPrimaryPhoto(
            @PathVariable Long dogId,
            @PathVariable Long photoId) {
        try {
            dogService.setPrimaryPhoto(dogId, photoId);
            return ResponseEntity.ok(Map.of("message", "Fotoja kryesore u përditësua."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{dogId}/photos/{photoId}")
    public ResponseEntity<?> deletePhoto(
            @PathVariable Long dogId,
            @PathVariable Long photoId) {
        try {
            dogService.deletePhoto(dogId, photoId);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // NEW: Update dog text fields (used by the Edit modal)
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDog(
            @PathVariable Long id,
            @RequestBody UpdateDogRequest request) {
        try {
            dogService.updateDog(
                    id,
                    request.name(),
                    request.breed(),
                    request.age(),
                    request.health());
            return ResponseEntity.ok(Map.of("message", "Qeni u përditësua."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", e.getMessage()));
        }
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