package com.example.demo.application.dto;

import java.time.LocalDateTime;
import java.util.Map;

public record AuditLogResponse(
        Long id,
        Long userId,
        String userFullName,
        String action,
        String entityType,
        String entityId,
        Map<String, Object> details,
        String ipAddress,
        LocalDateTime timestamp
) {}