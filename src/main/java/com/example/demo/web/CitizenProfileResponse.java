package com.example.demo.web;

import com.example.demo.infrastructure.CitizenProfileEntity;

public record CitizenProfileResponse(
        Long id,
        Long userId,
        String email,
        String fullName,
        String address,
        String phone,
        String personalId
) {
    public static CitizenProfileResponse fromEntity(CitizenProfileEntity entity) {
        Long userId = entity.getUserid() != null ? entity.getUserid().getId() : null;
        String email = entity.getUserid() != null ? entity.getUserid().getEmail() : null;
        String fullName = entity.getUserid() != null ? entity.getUserid().getFullName() : null;

        return new CitizenProfileResponse(
                entity.getId(),
                userId,
                email,
                fullName,
                entity.getAddress(),
                entity.getPhone(),
                entity.getPersonalId()
        );
    }
}