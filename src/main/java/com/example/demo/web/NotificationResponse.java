package com.example.demo.web;

import com.example.demo.infrastructure.NotificationEntity;

import java.time.LocalDateTime;

public record NotificationResponse(
        Long id,
        String title,
        String message,
        boolean read,
        LocalDateTime sentAt
) {
    public static NotificationResponse from(NotificationEntity n) {
        return new NotificationResponse(n.getId(), n.getTitle(), n.getMessage(), n.isRead(), n.getSentAt());
    }
}
