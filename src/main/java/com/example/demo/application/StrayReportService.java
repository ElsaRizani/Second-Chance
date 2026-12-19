package com.example.demo.application;

import com.example.demo.domain.StrayReport;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.StrayReportEntity;
import com.example.demo.infrastructure.StrayReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class StrayReportService{

    private final CitizenProfileRepository citizenProfileRepository;
    private final StrayReportRepository strayReportRepository;
    private final AuditLogService auditLogService;

    public StrayReportService(
            CitizenProfileRepository citizenProfileRepository,
            StrayReportRepository strayReportRepository,
            AuditLogService auditLogService) {
        this.citizenProfileRepository = citizenProfileRepository;
        this.strayReportRepository = strayReportRepository;
        this.auditLogService = auditLogService;
    }

    // workflow 1: Krijimi i nje raportimi per qen endacak
    // Nese currentUserId eshte null, raportimi vjen nga nje mysafir (reporter = null)
    @Transactional
    public void createStrayReport(
            Long currentUserId,
            String location,
            String description,
            String color,
            String photoURL) {

        CitizenProfileEntity reporter = currentUserId != null
                ? getCitizenProfileByUserId(currentUserId)
                : null;

        StrayReport reportDomain = new StrayReport(
                null,
                reporter != null ? reporter.getId() : null,
                location,
                description,
                color,
                photoURL);

        StrayReportEntity entity = new StrayReportEntity();
        entity.setReporter(reporter);
        entity.setLocation(reportDomain.getLocation());
        entity.setDescription(reportDomain.getDescription());
        entity.setColor(reportDomain.getColor());
        entity.setPhotoURL(reportDomain.getPhotoURL());
        entity.setStatus(reportDomain.getStatus());

        StrayReportEntity savedEntity = strayReportRepository.save(entity);
        
        auditLogService.log(
            "STRAY_REPORT_CREATED",
            "STRAY_REPORT",
            savedEntity.getId().toString(),
            Map.of(
                "location", savedEntity.getLocation(),
                "description", savedEntity.getDescription(),
                "color", savedEntity.getColor(),
                "reporterId", reporter != null ? reporter.getId() : "GUEST"
            )
        );
    }

    // workflow 2: Perditesimi i te dhenave te raportimit nga pronari/raportuesi
    @Transactional
    public void updateStrayReport(
            Long reportId,
            Long currentUserId,
            String location,
            String description,
            String color,
            String photoURL) {

        CitizenProfileEntity reporter = getCitizenProfileByUserId(currentUserId);
        StrayReportEntity entity = strayReportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Raportimi me id " + reportId + " nuk u gjet."));

        Long existingReporterId = entity.getReporter() != null ? entity.getReporter().getId() : null;
        if (existingReporterId == null || !existingReporterId.equals(reporter.getId())) {
            throw new SecurityException("Nuk keni të drejtë të përditësoni këtë raportim.");
        }

        StrayReport reportDomain = new StrayReport(
                entity.getId(),
                existingReporterId,
                entity.getLocation(),
                entity.getDescription(),
                entity.getColor(),
                entity.getPhotoURL(),
                entity.getStatus());

        reportDomain.updateDetails(location, description, color, photoURL);

        String previousLocation = entity.getLocation();
        String previousDescription = entity.getDescription();
        String previousColor = entity.getColor();
        String previousPhotoURL = entity.getPhotoURL();

        entity.setLocation(reportDomain.getLocation());
        entity.setDescription(reportDomain.getDescription());
        entity.setColor(reportDomain.getColor());
        entity.setPhotoURL(reportDomain.getPhotoURL());

        strayReportRepository.save(entity);
        auditLogService.log(
            "STRAY_REPORT_UPDATED",
            "STRAY_REPORT",
            reportId.toString(),
            Map.of(
                "previousLocation", previousLocation,
                "newLocation", entity.getLocation(),
                "previousDescription", previousDescription,
                "newDescription", entity.getDescription(),
                "previousColor", previousColor,
                "newColor", entity.getColor()
            )
        );
    }

    // workflow 3: Ndryshimi i statusit te raportimit permes domain-it
    @Transactional
    public void updateReportStatus(Long reportId, String newStatus) {

        StrayReportEntity entity = strayReportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Raportimi me id " + reportId + " nuk u gjet."));

        Long reporterId = entity.getReporter() != null ? entity.getReporter().getId() : null;
        StrayReport reportDomain = new StrayReport(
                entity.getId(),
                reporterId,
                entity.getLocation(),
                entity.getDescription(),
                entity.getColor(),
                entity.getPhotoURL(),
                entity.getStatus());

        String previousStatus = entity.getStatus();

        reportDomain.changeStatus(newStatus);

        entity.setStatus(reportDomain.getStatus());
        strayReportRepository.save(entity);

        auditLogService.log(
            "STRAY_REPORT_STATUS_UPDATED",
            "STRAY_REPORT",
            reportId.toString(),
            Map.of(
                "previousStatus", previousStatus,
                "newStatus", entity.getStatus()
            )
        );
    }

    // workflow 4: Fshirja e raportimit nga raportuesi
    @Transactional
    public void deleteStrayReport(Long reportId, Long currentUserId) {
        CitizenProfileEntity reporter = getCitizenProfileByUserId(currentUserId);

        StrayReportEntity entity = strayReportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Raportimi me id " + reportId + " nuk u gjet."));

        if (entity.getReporter() == null || !entity.getReporter().getId().equals(reporter.getId())) {
            throw new SecurityException("Nuk keni të drejtë të fshini këtë raportim.");
        }

        auditLogService.log(
            "STRAY_REPORT_DELETED",
            "STRAY_REPORT",
            reportId.toString(),
            Map.of(
                "location", entity.getLocation(),
                "description", entity.getDescription(),
                "color", entity.getColor()
            )
        );

        strayReportRepository.delete(entity);
    }

    @Transactional
    public String updateMyStrayReport(
            Long reportId,
            Long currentUserId,
            String location,
            String description,
            String color,
            String newPhotoURL,
            boolean removePhoto) {

        StrayReportEntity entity = getOwnOpenReport(reportId, currentUserId);

        String previousPhotoURL = entity.getPhotoURL();
        String finalPhotoURL = newPhotoURL != null
                ? newPhotoURL
                : (removePhoto ? null : previousPhotoURL);

        StrayReport reportDomain = new StrayReport(
                entity.getId(),
                entity.getReporter().getId(),
                entity.getLocation(),
                entity.getDescription(),
                entity.getColor(),
                previousPhotoURL,
                entity.getStatus());

        reportDomain.updateDetails(location, description, color, finalPhotoURL);

        entity.setLocation(reportDomain.getLocation());
        entity.setDescription(reportDomain.getDescription());
        entity.setColor(reportDomain.getColor());
        entity.setPhotoURL(finalPhotoURL);

        strayReportRepository.save(entity);
        auditLogService.log(
            "STRAY_REPORT_UPDATED",
            "STRAY_REPORT",
            reportId.toString(),
            Map.of(
                "previousPhotoURL", previousPhotoURL != null ? previousPhotoURL : "NONE",
                "newPhotoURL", finalPhotoURL != null ? finalPhotoURL : "NONE"
            )
        );

        return previousPhotoURL != null && !previousPhotoURL.equals(finalPhotoURL)
                ? previousPhotoURL
                : null;
    }

    @Transactional
    public String deleteMyStrayReport(Long reportId, Long currentUserId) {
        StrayReportEntity entity = getOwnOpenReport(reportId, currentUserId);
        String photoURL = entity.getPhotoURL();
        auditLogService.log(
            "STRAY_REPORT_DELETED",
            "STRAY_REPORT",
            reportId.toString(),
            Map.of(
                "location", entity.getLocation(),
                "description", entity.getDescription(),
                "color", entity.getColor()
            )
        );
        strayReportRepository.delete(entity);
        return photoURL;
    }

    // Leximi i raportimeve te perdoruesit aktual
    @Transactional(readOnly = true)
    public List<StrayReportEntity> getReportsByCurrentUser(Long currentUserId) {
        CitizenProfileEntity reporter = getCitizenProfileByUserId(currentUserId);
        return strayReportRepository.findByReporter_Id(reporter.getId());
    }

    // Leximi i te gjitha raportimeve
    @Transactional(readOnly = true)
    public List<StrayReportEntity> getAllStrayReports() {
        return strayReportRepository.findAll();
    }

    private StrayReportEntity getOwnOpenReport(Long reportId, Long currentUserId) {
        CitizenProfileEntity reporter = getCitizenProfileByUserId(currentUserId);

        StrayReportEntity entity = strayReportRepository.findById(reportId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Raportimi me id " + reportId + " nuk u gjet."));

        if (entity.getReporter() == null || !entity.getReporter().getId().equals(reporter.getId())) {
            throw new SecurityException("Nuk keni të drejtë për këtë raportim.");
        }

        if (!"OPEN".equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Raportimi mund të ndryshohet ose fshihet vetëm kur është i hapur.");
        }

        return entity;
    }

    private CitizenProfileEntity getCitizenProfileByUserId(Long currentUserId) {
        return citizenProfileRepository.findByUser_Id(currentUserId)
                .orElseThrow(() -> new IllegalStateException(
                        "Përdoruesi me id " + currentUserId + " nuk ka profil qytetari."));
    }
}