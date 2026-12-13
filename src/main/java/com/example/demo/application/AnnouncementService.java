package com.example.demo.application;

import com.example.demo.domain.Announcement;
import com.example.demo.infrastructure.AnnouncementEntity;
import com.example.demo.infrastructure.AnnouncementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// Njoftimet publike (festat, fushatat...). Admini i menaxhon, qytetaret i shohin aktivet.
@Service
public class AnnouncementService {

    private static final int MAX_TITLE = 150;
    private static final int MAX_CONTENT = 2000;

    private final AnnouncementRepository announcementRepository;

    public AnnouncementService(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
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
        return announcementRepository.save(entity);
    }

    @Transactional
    public AnnouncementEntity updateAnnouncement(Long id, String title, String content) {
        validate(title, content);
        AnnouncementEntity entity = findOrThrow(id);
        entity.setTitle(title.trim());
        entity.setContent(content.trim());
        return announcementRepository.save(entity);
    }

    @Transactional
    public AnnouncementEntity setActive(Long id, boolean active) {
        AnnouncementEntity entity = findOrThrow(id);
        entity.setActive(active);
        return announcementRepository.save(entity);
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        announcementRepository.delete(findOrThrow(id));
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
