package com.example.demo.web;

import com.example.demo.application.AuditLogService;
import com.example.demo.application.dto.AuditLogResponse;
import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditLogController {
    private final AuditLogService auditLogService;
    private final UserRepository userRepository;

    public AuditLogController(AuditLogService auditLogService, UserRepository userRepository) {
        this.auditLogService = auditLogService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<AuditLogResponse>> getAllAuditLogs(Authentication authentication) {
        requireAdmin(authentication);

        return ResponseEntity.ok(auditLogService.getAllAuditLogs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuditLogResponse> getAuditLogById(@PathVariable Long id, Authentication authentication) {
        requireAdmin(authentication);

        return ResponseEntity.ok(auditLogService.getAuditLogById(id));
    }

    private void requireAdmin(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new SecurityException("Authentication required.");
        }

        UserEntity user = userRepository.findByEmail(authentication.getName()).orElseThrow(() -> new SecurityException("User not found."));

        if (user.getRole() != RoleEnum.ADMIN) {throw new SecurityException("Only administrators can access audit logs.");
        }
    }
}