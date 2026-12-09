package com.example.demo.web;

import com.example.demo.infrastructure.ShelterEntity;

public record MyShelterResponse(
        Long id,
        String name,
        String municipality,
        int capacity,
        long dogCount
) {
    public static MyShelterResponse fromEntity(ShelterEntity entity, long dogCount) {
        return new MyShelterResponse(
                entity.getId(),
                entity.getName(),
                entity.getMunicipality(),
                entity.getCapacity(),
                dogCount
        );
    }
}