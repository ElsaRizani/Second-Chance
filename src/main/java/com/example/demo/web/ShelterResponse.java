package com.example.demo.web;

import com.example.demo.infrastructure.ShelterEntity;

public record ShelterResponse(
        Long id,
        String name,
        String municipality,
        int capacity,
        Long managerId
) {
    public static ShelterResponse fromEntity(ShelterEntity entity) {
        Long managerId = entity.getManager() != null ? entity.getManager().getId() : null;

        return new ShelterResponse(
                entity.getId(),
                entity.getName(),
                entity.getMunicipality(),
                entity.getCapacity(),
                managerId
        );
    }
}