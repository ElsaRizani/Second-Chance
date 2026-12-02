package com.example.demo.web;

import com.example.demo.infrastructure.ToolsEntity;

import java.util.List;
import java.util.Objects;

public record ToolResponse(
        Long id,
        String type,
        int quantity,
        List<Long> shelterIds
) {
    public static ToolResponse fromEntity(ToolsEntity entity) {
        List<Long> shelterIds = entity.getShelterTools() == null
                ? List.of()
                : entity.getShelterTools().stream()
                        .map(st -> (st != null && st.getShelter() != null) ? st.getShelter().getId() : null)
                        .filter(Objects::nonNull)
                        .distinct()
                        .toList();

        return new ToolResponse(
                entity.getId(),
                entity.getType(),
                entity.getQuantity(),
                shelterIds
        );
    }
}