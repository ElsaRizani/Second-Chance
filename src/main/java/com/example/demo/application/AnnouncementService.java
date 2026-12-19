package com.example.demo.application;

import com.example.demo.domain.Announcement;
import com.example.demo.infrastructure.AnnouncementEntity;
import com.example.demo.infrastructure.AnnouncementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

// Njoftimet publike (festat, fushatat...). Admini i menaxhon, qytetaret i shohin aktivet.
@Service
public class AnnouncementService {

    private static final int MAX_TITLE = 150;
    private static final int MAX_CONTENT = 2000;

    private final AnnouncementRepository announcementRepository;
    private final AuditLogService auditLogService;

    public AnnouncementService(AnnouncementRepository announcementRepository, AuditLogService auditLogService) {
        this.announcementRepository = announcementRepository;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<AnnouncementEntity> getActiveAnnouncements() {
        return announcementRepository.findByActiveTrueOrderByPublishedDateDescIdDesc();
    }

    @Transactional(readOnly = true)
    public List<AnnouncementEntity> getAllAnnouncements() {
        return announcementRepository.findAllByOrderByPublishedDateDescIdDesc();
    }

    @Transactional
    public AnnouncementEntity createAnnouncement(String title, String content) {
        validate(title, content);

        // domain-i e vendos daten e sotme dhe active = true
        Announcement domain = new Announcement(null, title.trim(), content.trim());

        AnnouncementEntity entity = new AnnouncementEntity();
        entity.setTitle(domain.getTitle());
        entity.setContent(domain.getContent());
        entity.setPublishedDate(domain.getPublishedDate());
        entity.setActive(domain.isActive());
        AnnouncementEntity saved = announcementRepository.save(entity);

        auditLogService.log(
            "CREATE",
            "ANNOUNCEMENT",
            String.valueOf(saved.getId()),
            Map.of(
                "title", saved.getTitle(),
                "active", saved.isActive()
            )
        );

        return saved;
    }

    @Transactional
    public AnnouncementEntity updateAnnouncement(Long id, String title, String content) {
        validate(title, content);
        AnnouncementEntity entity = findOrThrow(id);
        String oldTitle = entity.getTitle();
        entity.setTitle(title.trim());
        entity.setContent(content.trim());
        AnnouncementEntity saved = announcementRepository.save(entity);

        auditLogService.log(
            "UPDATE",
            "ANNOUNCEMENT",
            String.valueOf(saved.getId()),
            Map.of(
                "oldTitle", oldTitle,
                "newTitle", saved.getTitle()
            )
        );

        return saved;
    }

    @Transactional
    public AnnouncementEntity setActive(Long id, boolean active) {
        AnnouncementEntity entity = findOrThrow(id);
        boolean oldStatus = entity.isActive();
        entity.setActive(active);

        AnnouncementEntity saved = announcementRepository.save(entity);

        auditLogService.log(
            active ? "ACTIVATE" : "DEACTIVATE",
            "ANNOUNCEMENT",
            String.valueOf(saved.getId()),
            Map.of(
                "title", saved.getTitle(),
                "oldActive", oldStatus,
                "newActive", active
            )
        );

        return saved;
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        AnnouncementEntity entity = findOrThrow(id);

        auditLogService.log(
            "DELETE",
            "ANNOUNCEMENT",
            String.valueOf(entity.getId()),
            Map.of(
                "title", entity.getTitle(),
                "active", entity.isActive()
            )
        );

        announcementRepository.delete(entity);
    }

    private AnnouncementEntity findOrThrow(Long id) {
        return announcementRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Njoftimi nuk u gjet."));
    }

    private static void validate(String title, String content) {
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Titulli eshte i detyrueshem.");
        }
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Permbajtja eshte e detyrueshme.");
        }
        if (title.trim().length() > MAX_TITLE) {
            throw new IllegalArgumentException("Titulli mund te kete me se shumti " + MAX_TITLE + " karaktere.");
        }
        if (content.trim().length() > MAX_CONTENT) {
            throw new IllegalArgumentException("Permbajtja mund te kete me se shumti " + MAX_CONTENT + " karaktere.");
        }
    }
}
