package com.example.demo.web;

import com.example.demo.infrastructure.ShelterToolsEntity;

public record MyShelterToolResponse(
        Long id,
        Long toolId,
        String type,
        int quantity
) {
    public static MyShelterToolResponse fromEntity(ShelterToolsEntity entity) {
        return new MyShelterToolResponse(
                entity.getId(),
                entity.getTool() != null ? entity.getTool().getId() : null,
                entity.getTool() != null ? entity.getTool().getType() : null,
                entity.getQuantity()
        );
    }
}