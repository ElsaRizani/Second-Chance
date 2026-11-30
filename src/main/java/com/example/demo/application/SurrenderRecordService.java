package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.SurrenderRecord;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.SurrenderRecordEntity;
import com.example.demo.infrastructure.SurrenderRecordRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class SurrenderRecordService {

    private final SurrenderRecordRepository surrenderRecordRepository;
    private final CitizenProfileRepository citizenProfileRepository;
    private final UserRepository userRepository;

    public SurrenderRecordService(
            SurrenderRecordRepository surrenderRecordRepository,
            CitizenProfileRepository citizenProfileRepository,
            UserRepository userRepository) {
        this.surrenderRecordRepository = surrenderRecordRepository;
        this.citizenProfileRepository = citizenProfileRepository;
        this.userRepository = userRepository;
    }

    // workflow 1: Qytetari poston dorezimin e qenit me daten aktuale
    @Transactional
    public void createSurrenderRecord(
            Long currentUserId,
            String name,
            String lastName,
            String reason,
            LocalDate surrenderDate) {

        UserEntity currentUser = getAuthorizedUser(currentUserId);

        if (currentUser.getRole() != RoleEnum.CITIZEN) {
            throw new SecurityException("Vetëm qytetarët (CITIZEN) mund të dorëzojnë një regjistrim të ri.");
        }

        CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
        LocalDate creationDate = LocalDate.now();

        SurrenderRecord domainRecord = new SurrenderRecord(
                null,
                citizen.getId(),
                name,
                lastName,
                reason,
                creationDate);

        SurrenderRecordEntity entity = new SurrenderRecordEntity();
        entity.setCitizen(citizen);
        entity.setName(domainRecord.getName());
        entity.setLastName(domainRecord.getLastName());
        entity.setReason(domainRecord.getReason());
        entity.setSurrenderDate(domainRecord.getSurrenderDate());

        surrenderRecordRepository.save(entity);
    }

    // workflow 2: Perditesimi i te dhenave te dorezimit (pronari CITIZEN ose ADMIN / STAFF)
    @Transactional
    public void updateSurrenderRecord(
            Long recordId,
            Long currentUserId,
            String name,
            String lastName,
            String reason,
            LocalDate surrenderDate) {

        UserEntity currentUser = getAuthorizedUser(currentUserId);

        SurrenderRecordEntity entity = surrenderRecordRepository.findById(recordId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Regjistrimi i dorëzimit me id " + recordId + " nuk u gjet."));

        Long ownerCitizenId = entity.getCitizen() != null ? entity.getCitizen().getId() : null;

        if (!isAdminOrStaff(currentUser)) {
            CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
            if (ownerCitizenId == null || !ownerCitizenId.equals(citizen.getId())) {
                throw new SecurityException("Nuk keni të drejtë të përditësoni këtë regjistrim dorëzimi.");
            }
        }

        Long targetCitizenId = ownerCitizenId != null ? ownerCitizenId : currentUserId;

        SurrenderRecord domainRecord = new SurrenderRecord(
                entity.getId(),
                targetCitizenId,
                entity.getName(),
                entity.getLastName(),
                entity.getReason(),
                entity.getSurrenderDate());

        domainRecord.updateDetails(name, lastName, reason, surrenderDate);

        entity.setName(domainRecord.getName());
        entity.setLastName(domainRecord.getLastName());
        entity.setReason(domainRecord.getReason());
        entity.setSurrenderDate(domainRecord.getSurrenderDate());

        surrenderRecordRepository.save(entity);
    }

    // workflow 3: Fshirja e regjistrimit te dorezimit (pronari CITIZEN ose ADMIN / STAFF)
    @Transactional
    public void deleteSurrenderRecord(Long recordId, Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);

        SurrenderRecordEntity entity = surrenderRecordRepository.findById(recordId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Regjistrimi i dorëzimit me id " + recordId + " nuk u gjet."));

        if (!isAdminOrStaff(currentUser)) {
            CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
            Long ownerCitizenId = entity.getCitizen() != null ? entity.getCitizen().getId() : null;
            if (ownerCitizenId == null || !ownerCitizenId.equals(citizen.getId())) {
                throw new SecurityException("Nuk keni të drejtë të fshini këtë regjistrim dorëzimi.");
            }
        }

        surrenderRecordRepository.delete(entity);
    }

    // Leximi i regjistrimeve: ADMIN dhe STAFF shohin te gjitha; CITIZEN sheh vetem te vetat
    @Transactional(readOnly = true)
    public List<SurrenderRecordEntity> getAllSurrenderRecords(Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);

        if (isAdminOrStaff(currentUser)) {
            return surrenderRecordRepository.findAll();
        }

        CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
        return surrenderRecordRepository.findByCitizen_Id(citizen.getId());
    }

    // Leximi i regjistrimeve te qytetarit aktual (ose te gjitha nese eshte ADMIN / STAFF)
    @Transactional(readOnly = true)
    public List<SurrenderRecordEntity> getSurrenderRecordsByCurrentUser(Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);

        if (isAdminOrStaff(currentUser)) {
            return surrenderRecordRepository.findAll();
        }

        CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
        return surrenderRecordRepository.findByCitizen_Id(citizen.getId());
    }

    private UserEntity getAuthorizedUser(Long currentUserId) {
        if (currentUserId == null) {
            throw new IllegalArgumentException("Header-i X-User-Id mungon ose është i pavlefshëm.");
        }

        return userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Përdoruesi me id " + currentUserId + " nuk u gjet."));
    }

    private boolean isAdminOrStaff(UserEntity user) {
        RoleEnum role = user.getRole();
        return role == RoleEnum.ADMIN || role == RoleEnum.STAFF;
    }

    private CitizenProfileEntity getCitizenProfileByUserId(Long currentUserId) {
        return citizenProfileRepository.findByUser_Id(currentUserId)
                .orElseThrow(() -> new IllegalStateException(
                        "Përdoruesi me id " + currentUserId + " nuk ka profil qytetari."));
    }
}