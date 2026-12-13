package com.example.demo.web;

import com.example.demo.application.AnnouncementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    // per cdo perdorues te kycur (popup-i te qytetari)
    @GetMapping("/active")
    public List<AnnouncementResponse> getActive() {
        return announcementService.getActiveAnnouncements().stream()
                .map(AnnouncementResponse::from)
                .toList();
    }

    // prej ketu e poshte: vetem admini
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<AnnouncementResponse> getAll() {
        return announcementService.getAllAnnouncements().stream()
                .map(AnnouncementResponse::from)
                .toList();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<AnnouncementResponse> create(@RequestBody AnnouncementRequest request) {
        AnnouncementResponse created = AnnouncementResponse.from(
                announcementService.createAnnouncement(request.title(), request.content()));
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public AnnouncementResponse update(@PathVariable Long id, @RequestBody AnnouncementRequest request) {
        return AnnouncementResponse.from(
                announcementService.updateAnnouncement(id, request.title(), request.content()));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/activate")
    public AnnouncementResponse activate(@PathVariable Long id) {
        return AnnouncementResponse.from(announcementService.setActive(id, true));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/deactivate")
    public AnnouncementResponse deactivate(@PathVariable Long id) {
        return AnnouncementResponse.from(announcementService.setActive(id, false));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        announcementService.deleteAnnouncement(id);
        return ResponseEntity.noContent().build();
    }
}
