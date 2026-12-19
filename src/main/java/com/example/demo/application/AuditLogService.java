package com.example.demo.application;

import com.example.demo.infrastructure.AuditLogEntity;
import com.example.demo.infrastructure.AuditLogRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import com.example.demo.application.dto.AuditLogResponse;
import org.springframework.transaction.annotation.Transactional;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.List;


@Service
public class AuditLogService {
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public AuditLogService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    public void log(String action, String entityType, String entityId, Map<String, Object> details) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        UserEntity user = null;

        if (authentication != null && authentication.isAuthenticated() && !"anonymousUser".equals(authentication.getPrincipal())) {
            user = userRepository.findByEmail(authentication.getName()).orElse(null);
        }

        String ipAddress = null;
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            ipAddress = request.getRemoteAddr();
        }

        AuditLogEntity auditLog = new AuditLogEntity();

        auditLog.setUser(user);
        auditLog.setAction(action);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDetails(details);
        auditLog.setIpAddress(ipAddress);
        auditLog.setTimestamp(LocalDateTime.now());
        auditLogRepository.save(auditLog);
    }

    @Transactional(readOnly = true)
    public List<AuditLogResponse> getAllAuditLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc().stream().map(this::toResponse).toList();
    }
    
    @Transactional(readOnly = true)
    public AuditLogResponse getAuditLogById(Long id) {
        AuditLogEntity entity = auditLogRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Audit log not found."));
    
        return toResponse(entity);
    }
    
    private AuditLogResponse toResponse(AuditLogEntity entity) {
        UserEntity user = entity.getUser();
    
        return new AuditLogResponse(
                entity.getId(),
                user != null ? user.getId() : null,
                user != null ? user.getFullName() : "System",
                entity.getAction(),
                entity.getEntityType(),
                entity.getEntityId(),
                entity.getDetails(),
                entity.getIpAddress(),
                entity.getTimestamp()
        );
    }
}