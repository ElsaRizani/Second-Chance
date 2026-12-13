package com.example.demo.web;

import com.example.demo.application.AccessControlService;
import com.example.demo.application.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// njoftimet e user-it te kyqur (cdo rol)
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final AccessControlService accessControl;

    public NotificationController(NotificationService notificationService, AccessControlService accessControl) {
        this.notificationService = notificationService;
        this.accessControl = accessControl;
    }

    @GetMapping("/my")
    public List<NotificationResponse> getMy(Authentication authentication) {
        return notificationService.getMyNotifications(accessControl.currentUserId(authentication)).stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @GetMapping("/my/unread-count")
    public Map<String, Long> unreadCount(Authentication authentication) {
        return Map.of("count", notificationService.countUnread(accessControl.currentUserId(authentication)));
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markAsRead(Authentication authentication, @PathVariable Long id) {
        return NotificationResponse.from(notificationService.markAsRead(accessControl.currentUserId(authentication), id));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(Authentication authentication) {
        notificationService.markAllAsRead(accessControl.currentUserId(authentication));
        return ResponseEntity.noContent().build();
    }
}
