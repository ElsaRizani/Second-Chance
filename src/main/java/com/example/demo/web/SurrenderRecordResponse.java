package com.example.demo.web;

import com.example.demo.infrastructure.SurrenderRecordEntity;
import java.time.LocalDate;

public record SurrenderRecordResponse(
        Long id,
        Long citizenId,
        Long userId,
        String name,
        String lastName,
        String reason,
        LocalDate surrenderDate,
        String status
) {
    public static SurrenderRecordResponse fromEntity(SurrenderRecordEntity entity) {
        Long citizenId = entity.getCitizen() != null ? entity.getCitizen().getId() : null;
        Long userId = (entity.getCitizen() != null && entity.getCitizen().getUserid() != null)
                ? entity.getCitizen().getUserid().getId()
                : null;

        return new SurrenderRecordResponse(
                entity.getId(),
                citizenId,
                userId,
                entity.getName(),
                entity.getLastName(),
                entity.getReason(),
                entity.getSurrenderDate(),
                entity.getStatus().name()
        );
    }
}