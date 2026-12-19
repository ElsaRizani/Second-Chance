package com.example.demo.application;

import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.SurrenderRecord;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.ShelterEntity;
import com.example.demo.infrastructure.ShelterRepository;
import com.example.demo.infrastructure.SurrenderRecordEntity;
import com.example.demo.infrastructure.SurrenderRecordRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class SurrenderRecordService {

    // Dorezimi bashke me qenin qe u regjistrua prej tij (dog = null kur eshte ende
    // ne pritje)
    public record SurrenderWithStatus(SurrenderRecordEntity record, DogEntity dog, String shelterName) {
    }

    private final SurrenderRecordRepository surrenderRecordRepository;
    private final CitizenProfileRepository citizenProfileRepository;
    private final UserRepository userRepository;
    private final DogRepository dogRepository;
    private final ShelterRepository shelterRepository;
    private final AuditLogService auditLogService;

    public SurrenderRecordService(
            SurrenderRecordRepository surrenderRecordRepository,
            CitizenProfileRepository citizenProfileRepository,
            UserRepository userRepository,
            DogRepository dogRepository,
            ShelterRepository shelterRepository,
            AuditLogService auditLogService) {
        this.surrenderRecordRepository = surrenderRecordRepository;
        this.citizenProfileRepository = citizenProfileRepository;
        this.userRepository = userRepository;
        this.dogRepository = dogRepository;
        this.shelterRepository = shelterRepository;
        this.auditLogService = auditLogService;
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

        SurrenderRecordEntity savedRecord = surrenderRecordRepository.save(entity);

        auditLogService.log(
            "SURRENDER_CREATED",
            "SURRENDER_RECORD",
            savedRecord.getId().toString(),
            Map.of(
                "citizenId", citizen.getId(),
                "name", savedRecord.getName(),
                "lastName", savedRecord.getLastName(),
                "surrenderDate", savedRecord.getSurrenderDate().toString()
            )
        );
    }

    // workflow 2: Perditesimi i te dhenave te dorezimit (pronari CITIZEN ose ADMIN
    // / STAFF)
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

        String previousName = entity.getName();
        String previousLastName = entity.getLastName();
        String previousReason = entity.getReason();
        LocalDate previousSurrenderDate = entity.getSurrenderDate();

        entity.setName(domainRecord.getName());
        entity.setLastName(domainRecord.getLastName());
        entity.setReason(domainRecord.getReason());
        entity.setSurrenderDate(domainRecord.getSurrenderDate());

        surrenderRecordRepository.save(entity);

        auditLogService.log(
            "SURRENDER_UPDATED",
            "SURRENDER_RECORD",
            recordId.toString(),
            Map.of(
                "previousName", previousName,
                "newName", entity.getName(),
                "previousLastName", previousLastName,
                "newLastName", entity.getLastName(),
                "previousReason", previousReason,
                "newReason", entity.getReason(),
                "previousSurrenderDate", previousSurrenderDate.toString(),
                "newSurrenderDate", entity.getSurrenderDate().toString()
            )
        );
    }

    // workflow 3: Fshirja e regjistrimit te dorezimit (pronari CITIZEN ose ADMIN /
    // STAFF)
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

        String deletedName = entity.getName();
        String deletedLastName = entity.getLastName();
        Long citizenId = entity.getCitizen() != null ? entity.getCitizen().getId() : null;

        surrenderRecordRepository.delete(entity);

        Map<String, Object> details = new java.util.HashMap<>();
        details.put("name", deletedName);
        details.put("lastName", deletedLastName);
        details.put("citizenId", citizenId);

        auditLogService.log(
            "SURRENDER_DELETED",
            "SURRENDER_RECORD",
            recordId.toString(),
            details
        );
    }

    // Leximi i regjistrimeve: ADMIN dhe STAFF shohin te gjitha; CITIZEN sheh vetem
    // te vetat
    @Transactional(readOnly = true)
    public List<SurrenderRecordEntity> getAllSurrenderRecords(Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);

        if (isAdminOrStaff(currentUser)) {
            return surrenderRecordRepository.findAll();
        }

        CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
        return surrenderRecordRepository.findByCitizen_Id(citizen.getId());
    }

    // Leximi i regjistrimeve te qytetarit aktual (ose te gjitha nese eshte ADMIN /
    // STAFF)
    @Transactional(readOnly = true)
    public List<SurrenderRecordEntity> getSurrenderRecordsByCurrentUser(Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);

        if (isAdminOrStaff(currentUser)) {
            return surrenderRecordRepository.findAll();
        }

        CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);
        return surrenderRecordRepository.findByCitizen_Id(citizen.getId());
    }

    // Dorezimet e qytetarit te kycur, bashke me statusin (ne pritje / pranuar ne
    // strehimore)
    @Transactional(readOnly = true)
    public List<SurrenderWithStatus> getMySurrendersWithStatus(Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);
        if (currentUser.getRole() != RoleEnum.CITIZEN) {
            throw new SecurityException("Vetëm qytetarët kanë dorëzime të veta.");
        }

        CitizenProfileEntity citizen = getCitizenProfileByUserId(currentUserId);

        return surrenderRecordRepository.findByCitizen_Id(citizen.getId())
                .stream()
                .map(record -> {
                    DogEntity dog = dogRepository.findBySurrenderRecord_Id(record.getId()).orElse(null);
                    String shelterName = null;
                    if (dog != null && dog.getShelterId() != null) {
                        shelterName = shelterRepository.findById(dog.getShelterId())
                                .map(ShelterEntity::getName)
                                .orElse(null);
                    }
                    return new SurrenderWithStatus(record, dog, shelterName);
                })
                .toList();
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

    @Transactional(readOnly = true)
    public List<SurrenderWithStatus> getAllSurrendersWithStatus(Long currentUserId) {
        UserEntity currentUser = getAuthorizedUser(currentUserId);
        if (!isAdminOrStaff(currentUser)) {
            throw new SecurityException("Vetëm ADMIN ose STAFF mund të shohin të gjitha dorëzimet.");
        }

        return surrenderRecordRepository.findAll()
                .stream()
                .map(record -> {
                    DogEntity dog = dogRepository.findBySurrenderRecord_Id(record.getId())
                            .orElse(null);
                    String shelterName = null;
                    if (dog != null && dog.getShelterId() != null) {
                        shelterName = shelterRepository.findById(dog.getShelterId())
                                .map(ShelterEntity::getName)
                                .orElse(null);
                    }
                    return new SurrenderWithStatus(record, dog, shelterName);
                })
                .toList();
    }

}