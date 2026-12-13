package com.example.demo.web;

import com.example.demo.infrastructure.AnnouncementEntity;

import java.time.LocalDate;

public record AnnouncementResponse(
        Long id,
        String title,
        String content,
        LocalDate publishedDate,
        boolean active
) {
    public static AnnouncementResponse from(AnnouncementEntity entity) {
        return new AnnouncementResponse(entity.getId(), entity.getTitle(), entity.getContent(),
                entity.getPublishedDate(), entity.isActive());
    }
}
