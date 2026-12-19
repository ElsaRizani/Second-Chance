package com.example.demo.application;

import com.example.demo.domain.CaptureRecord;
import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.StrayReport;
import com.example.demo.infrastructure.CaptureRecordEntity;
import com.example.demo.infrastructure.CaptureRecordRepository;
import com.example.demo.infrastructure.ShelterRepository;
import com.example.demo.infrastructure.StaffEntity;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.StrayReportEntity;
import com.example.demo.infrastructure.StrayReportRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class CaptureRecordService {

    private final CaptureRecordRepository captureRecordRepository;
    private final StrayReportRepository strayReportRepository;
    private final UserRepository userRepository;
    private final StaffRepository staffRepository;
    private final ShelterRepository shelterRepository;
    private final AuditLogService auditLogService;

    public CaptureRecordService(
            CaptureRecordRepository captureRecordRepository,
            StrayReportRepository strayReportRepository,
            UserRepository userRepository,
            StaffRepository staffRepository,
            ShelterRepository shelterRepository,
            AuditLogService auditLogService) {
        this.captureRecordRepository = captureRecordRepository;
        this.strayReportRepository = strayReportRepository;
        this.userRepository = userRepository;
        this.staffRepository = staffRepository;
        this.shelterRepository = shelterRepository;
        this.auditLogService = auditLogService;
    }

    private UserEntity verifyAndGetAuthorizedUser(Long currentUserId) {
        if (currentUserId == null) {
            throw new IllegalArgumentException("Header-i X-User-Id mungon ose është i pavlefshëm.");
        }

        UserEntity user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Përdoruesi me id " + currentUserId + " nuk u gjet."));

        RoleEnum role = user.getRole();
        if (role != RoleEnum.ADMIN && role != RoleEnum.STAFF) {
            throw new SecurityException(
                    "Vetëm ADMIN ose STAFF mund të kryejnë këtë veprim.");
        }

        if (role == RoleEnum.STAFF) {
            StaffEntity staff = staffRepository.findByUser_Id(currentUserId)
                    .orElseThrow(() -> new SecurityException(
                            "Përdoruesi STAFF nuk ka profil staf/menaxheri."));
            if (!shelterRepository.existsByManager_Id(staff.getId())) {
                throw new SecurityException(
                        "Ky STAFF nuk është i caktuar si menaxher i asnjë shelter-i.");
            }
        }

        return user;
    }

    private void validateCaptureDate(LocalDate captureDate) {
        if (captureDate != null && captureDate.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Data e kapjes (captureDate) nuk mund të jetë në të ardhmen.");
        }
    }

    @Transactional
    public void createCaptureRecord(Long currentUserId, Long strayReportId, LocalDate captureDate) {
        UserEntity currentUser = verifyAndGetAuthorizedUser(currentUserId);
        validateCaptureDate(captureDate);

        StrayReportEntity strayReport = strayReportRepository.findById(strayReportId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Raportimi me id " + strayReportId + " nuk u gjet."));

        if (captureRecordRepository.existsByStrayReport_Id(strayReportId)) {
            throw new IllegalStateException(
                    "Ky raportim tashmë ka një capture record.");
        }

        CaptureRecord domainRecord = new CaptureRecord(null, strayReportId, captureDate);

        CaptureRecordEntity entity = new CaptureRecordEntity();
        entity.setStrayReport(strayReport);
        entity.setCaptureDate(domainRecord.getCaptureDate());
        entity.setRecordedBy(currentUser);

        captureRecordRepository.save(entity);

        Long reporterId = strayReport.getReporter() != null ? strayReport.getReporter().getId() : null;
        StrayReport reportDomain = new StrayReport(
                strayReport.getId(),
                reporterId,
                strayReport.getLocation(),
                strayReport.getDescription(),
                strayReport.getStatus(),
                strayReport.getColor(),
                strayReport.getPhotoURL());
        reportDomain.changeStatus("CAPTURED");

        strayReport.setStatus(reportDomain.getStatus());
        strayReportRepository.save(strayReport);
        auditLogService.log(
            "CREATE",
            "CAPTURE_RECORD",
            String.valueOf(entity.getId()),
            Map.of(
                "strayReportId", strayReportId,
                "captureDate", String.valueOf(entity.getCaptureDate()),
                "recordedBy", currentUser.getId()
            )
        );
    }

    @Transactional
    public void updateCaptureRecord(Long currentUserId, Long id, Long strayReportId, LocalDate captureDate) {
        UserEntity currentUser = verifyAndGetAuthorizedUser(currentUserId);
        validateCaptureDate(captureDate);

        CaptureRecordEntity entity = captureRecordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Capture record me id " + id + " nuk u gjet."));

        if (currentUser.getRole() == RoleEnum.STAFF) {
            if (entity.getRecordedBy() == null || !entity.getRecordedBy().getId().equals(currentUser.getId())) {
                throw new SecurityException(
                        "Menaxheri mund të përditësojë vetëm capture records që i ka shtuar vetë.");
            }
        }

        StrayReportEntity strayReport = strayReportRepository.findById(strayReportId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Raportimi me id " + strayReportId + " nuk u gjet."));

        Long currentStrayReportId = entity.getStrayReport() != null ? entity.getStrayReport().getId() : null;
        if (currentStrayReportId == null || !currentStrayReportId.equals(strayReportId)) {
            if (captureRecordRepository.existsByStrayReport_Id(strayReportId)) {
                throw new IllegalStateException(
                        "Ky raportim tashmë ka një capture record.");
            }
        }

        CaptureRecord domainRecord = new CaptureRecord(
                entity.getId(),
                strayReportId,
                captureDate);

        entity.setStrayReport(strayReport);
        entity.setCaptureDate(domainRecord.getCaptureDate());

        captureRecordRepository.save(entity);
        auditLogService.log(
            "UPDATE",
            "CAPTURE_RECORD",
            String.valueOf(entity.getId()),
            Map.of(
                "strayReportId", strayReportId,
                "captureDate", String.valueOf(entity.getCaptureDate()),
                "updatedBy", currentUser.getId()
            )
        );
    }

    @Transactional
    public void deleteCaptureRecord(Long currentUserId, Long id) {
        UserEntity currentUser = verifyAndGetAuthorizedUser(currentUserId);

        CaptureRecordEntity entity = captureRecordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Capture record me id " + id + " nuk u gjet."));

        if (currentUser.getRole() == RoleEnum.STAFF) {
            if (entity.getRecordedBy() == null || !entity.getRecordedBy().getId().equals(currentUser.getId())) {
                throw new SecurityException(
                        "Menaxheri mund të fshijë vetëm capture records që i ka shtuar vetë.");
            }
        }
        
        auditLogService.log(
            "DELETE",
            "CAPTURE_RECORD",
            String.valueOf(entity.getId()),
            Map.of(
                "strayReportId", entity.getStrayReport().getId(),
                "captureDate", String.valueOf(entity.getCaptureDate()),
                "deletedBy", currentUser.getId()
            )
        );

        captureRecordRepository.delete(entity);
    }

    @Transactional(readOnly = true)
    public List<CaptureRecordEntity> getAllCaptureRecords(Long currentUserId) {
        UserEntity currentUser = verifyAndGetAuthorizedUser(currentUserId);
        if (currentUser.getRole() == RoleEnum.ADMIN) {
            return captureRecordRepository.findAll();
        }
        return captureRecordRepository.findAllByRecordedBy_Id(currentUser.getId());
    }

    @Transactional(readOnly = true)
    public CaptureRecordEntity getCaptureRecordById(Long currentUserId, Long id) {
        UserEntity currentUser = verifyAndGetAuthorizedUser(currentUserId);
        CaptureRecordEntity entity = captureRecordRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Capture record me id " + id + " nuk u gjet."));

        if (currentUser.getRole() == RoleEnum.STAFF) {
            if (entity.getRecordedBy() == null || !entity.getRecordedBy().getId().equals(currentUser.getId())) {
                throw new SecurityException(
                        "Menaxheri mund të shohë vetëm capture records që i ka shtuar vetë.");
            }
        }

        return entity;
    }
}