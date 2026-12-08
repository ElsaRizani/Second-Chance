package com.example.demo.web;

import com.example.demo.domain.DogStatusEnum;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogPhotoEntity;

import java.util.List;

public record DogResponse(
        Long id,
        String name,
        String breed,
        int estimatedAge,
        String healthCondition,
        String status,
        Long shelterId,
        String photoUrl,
        boolean adoptable
) {
    public static DogResponse fromEntity(DogEntity entity) {
        return new DogResponse(
                entity.getId(),
                entity.getName(),
                entity.getBreed(),
                entity.getEstimatedAge(),
                entity.getHealthCondition(),
                entity.getStatus() != null ? entity.getStatus().name() : null,
                entity.getShelterId(),
                primaryPhotoUrl(entity.getPhotos()),
                entity.getStatus() == DogStatusEnum.IN_SHELTER
        );
    }

    private static String primaryPhotoUrl(List<DogPhotoEntity> photos) {
        if (photos == null || photos.isEmpty()) {
            return null;
        }
        return photos.stream()
                .filter(DogPhotoEntity::isPrimary)
                .findFirst()
                .orElse(photos.get(0))
                .getImageUrl();
    }
}