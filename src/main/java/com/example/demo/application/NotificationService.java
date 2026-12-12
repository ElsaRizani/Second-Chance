package com.example.demo.application;

import com.example.demo.domain.Notification;
import com.example.demo.infrastructure.NotificationEntity;
import com.example.demo.infrastructure.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Njoftimet personale. Modulet tjera (adoptimi, strehimorja...) thirrin veq notify(userId, titulli, mesazhi)
@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public NotificationEntity notify(Long recipientUserId, String title, String message) {
        if (recipientUserId == null) {
            throw new IllegalArgumentException("Marresi i njoftimit mungon.");
        }
        if (title == null || title.isBlank() || message == null || message.isBlank()) {
            throw new IllegalArgumentException("Njoftimi duhet te kete titull dhe mesazh.");
        }

        Notification domain = new Notification(null, recipientUserId, title.trim(), message.trim());

        NotificationEntity entity = new NotificationEntity();
        entity.setRecipientId(domain.getRecipientId());
        entity.setTitle(domain.getTitle());
        entity.setMessage(domain.getMessage());
        entity.setRead(domain.isRead());
        entity.setSentAt(domain.getSentAt());
        return notificationRepository.save(entity);
    }

    @Transactional(readOnly = true)
    public List<NotificationEntity> getMyNotifications(Long userId) {
        return notificationRepository.findByRecipientIdOrderBySentAtDescIdDesc(userId);
    }

    @Transactional(readOnly = true)
    public long countUnread(Long userId) {
        return notificationRepository.countByRecipientIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationEntity markAsRead(Long userId, Long notificationId) {
        NotificationEntity entity = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new IllegalArgumentException("Njoftimi nuk u gjet."));
        // njoftimi i dikujt tjeter = si me mos ekzistu
        if (!entity.getRecipientId().equals(userId)) {
            throw new IllegalArgumentException("Njoftimi nuk u gjet.");
        }
        entity.setRead(true);
        return notificationRepository.save(entity);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<NotificationEntity> unread = notificationRepository.findByRecipientIdAndIsReadFalse(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }
}
