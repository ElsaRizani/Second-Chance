package com.example.demo.application.dto;

import com.example.demo.infrastructure.DogPhotoEntity;

public record DogPhotoResponse(Long id, String imageUrl, boolean isPrimary) {
    public static DogPhotoResponse fromEntity(DogPhotoEntity photo) {
        return new DogPhotoResponse(
                photo.getId(),
                photo.getImageUrl(),
                photo.isPrimary());
    }
}