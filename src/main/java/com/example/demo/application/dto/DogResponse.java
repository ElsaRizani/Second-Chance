package com.example.demo.application.dto;

import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogPhotoEntity;
import java.time.LocalDate;

public record DogResponse(
        Long id,
        String name,
        String breed,
        int estimatedAge,
        String healthCondition,
        String status,
        Long shelterId,
        String shelterName,
        String originType,
        String originNotes,
        LocalDate intakeDate,
        Long captureRecordId,
        Long surrenderRecordId,
        String primaryPhotoUrl) {

    public static DogResponse fromEntity(DogEntity dog, String shelterName) {
        Long captureId = dog.getCaptureRecord() != null ? dog.getCaptureRecord().getId() : null;
        Long surrenderId = dog.getSurrenderRecord() != null ? dog.getSurrenderRecord().getId() : null;

        String resolvedOriginType = dog.getOriginType();
        if (resolvedOriginType == null || resolvedOriginType.isBlank()) {
            if (captureId != null) {
                resolvedOriginType = "CAPTURE";
            } else if (surrenderId != null) {
                resolvedOriginType = "SURRENDER";
            }
        }

        String primaryPhotoUrl = null;
        if (dog.getPhotos() != null && !dog.getPhotos().isEmpty()) {
            primaryPhotoUrl = dog.getPhotos().stream()
                    .filter(DogPhotoEntity::isPrimary)
                    .findFirst()
                    .orElse(dog.getPhotos().get(0))
                    .getImageUrl();
        }

        return new DogResponse(
                dog.getId(),
                dog.getName(),
                dog.getBreed(),
                dog.getEstimatedAge(),
                dog.getHealthCondition(),
                dog.getStatus() != null ? dog.getStatus().toString() : null,
                dog.getShelterId(),
                shelterName != null ? shelterName : "Pa strehimore",
                resolvedOriginType,
                dog.getOriginNotes(),
                dog.getIntakeDate(),
                captureId,
                surrenderId,
                primaryPhotoUrl
        );
    }
}