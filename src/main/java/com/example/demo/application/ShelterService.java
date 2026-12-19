package com.example.demo.application;

import com.example.demo.application.dto.ShelterResponse;
import com.example.demo.domain.DogStatusEnum;
import com.example.demo.domain.JobTitleEnum;
import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.Shelter;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.ShelterEntity;
import com.example.demo.infrastructure.ShelterRepository;
import com.example.demo.infrastructure.StaffEntity;
import com.example.demo.infrastructure.StaffRepository;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ShelterService {

    private final ShelterRepository shelterRepository;
    private final StaffRepository staffRepository;
    private final UserRepository userRepository;
    private final DogRepository dogRepository;
    private final AuditLogService auditLogService;

    public ShelterService(
            ShelterRepository shelterRepository,
            StaffRepository staffRepository,
            UserRepository userRepository,
            DogRepository dogRepository,
            AuditLogService auditLogService) {
        this.shelterRepository = shelterRepository;
        this.staffRepository = staffRepository;
        this.userRepository = userRepository;
        this.dogRepository = dogRepository;
        this.auditLogService = auditLogService;
    }

    // Krijimi i nje shelter-i te ri (vetem ADMIN)
    @Transactional
    public void createShelter(
            Long currentUserId,
            String name,
            String municipality,
            int capacity,
            Long managerId) {

        requireAdmin(currentUserId);

        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Emri i shelter-it është i detyrueshëm.");
        }
        if (municipality == null || municipality.trim().isEmpty()) {
            throw new IllegalArgumentException("Komuna është e detyrueshme.");
        }
        if (capacity <= 0) {
            throw new IllegalArgumentException("Kapaciteti fillestar duhet të jetë më i madh se 0.");
        }

        StaffEntity manager = null;
        int domainManagerId = 0;

        if (managerId != null) {
            if (shelterRepository.existsByManager_Id(managerId)) {
                throw new IllegalArgumentException("Ky menaxher (staff) tashmë është caktuar në një shelter tjetër.");
            }
            manager = staffRepository.findByUser_Id(managerId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Stafi me id " + managerId + " nuk u gjet."));
            domainManagerId = Math.toIntExact(manager.getId());
        }

        Shelter domainShelter = new Shelter(
                null,
                name.trim(),
                municipality.trim(),
                capacity,
                domainManagerId);

        ShelterEntity entity = new ShelterEntity();
        entity.setName(domainShelter.getName());
        entity.setMunicipality(domainShelter.getMunicipality());
        entity.setCapacity(domainShelter.getCapacity());
        entity.setManager(manager);

        ShelterEntity savedShelter = shelterRepository.save(entity);

        auditLogService.log(
                "SHELTER_CREATED",
                "SHELTER",
                savedShelter.getId().toString(),
                Map.of(
                        "name", savedShelter.getName(),
                        "municipality", savedShelter.getMunicipality(),
                        "capacity", savedShelter.getCapacity(),
                        "managerId", manager != null ? manager.getId() : "NONE"
                )
        );
    }

    // Perditesimi i shelter-it (vetem ADMIN; kapaciteti lejohet vetem te rritet ose
    // te mbetet i njejte)
    @Transactional
    public void updateShelter(
            Long shelterId,
            Long currentUserId,
            String name,
            String municipality,
            int capacity,
            Long managerId) {

        requireAdmin(currentUserId);

        ShelterEntity entity = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Shelter-i me id " + shelterId + " nuk u gjet."));

        if (capacity < entity.getCapacity()) {
            throw new IllegalArgumentException(
                    "Zvogëlimi i kapacitetit nuk lejohet. Kapaciteti aktual është "
                            + entity.getCapacity() + ", ndërsa u kërkua " + capacity + ".");
        }

        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Emri i shelter-it është i detyrueshëm.");
        }
        if (municipality == null || municipality.trim().isEmpty()) {
            throw new IllegalArgumentException("Komuna është e detyrueshme.");
        }

        StaffEntity targetManager = entity.getManager();
        if (managerId != null) {
            Long currentManagerId = targetManager != null ? targetManager.getId() : null;
            if (!managerId.equals(currentManagerId) && shelterRepository.existsByManager_Id(managerId)) {
                throw new IllegalArgumentException("Ky menaxher (staff) tashmë menaxhon një shelter tjetër.");
            }
            targetManager = staffRepository.findById(managerId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Stafi me id " + managerId + " nuk u gjet."));
        } else {
            targetManager = null;
        }

        int domainManagerId = targetManager != null ? Math.toIntExact(targetManager.getId()) : 0;

        Shelter domainShelter = new Shelter(
                entity.getId(),
                name.trim(),
                municipality.trim(),
                capacity,
                domainManagerId);
        
        String previousName = entity.getName();
        String previousMunicipality = entity.getMunicipality();
        int previousCapacity = entity.getCapacity();
        Long previousManagerId = entity.getManager() != null ? entity.getManager().getId() : null;

        entity.setName(domainShelter.getName());
        entity.setMunicipality(domainShelter.getMunicipality());
        entity.setCapacity(domainShelter.getCapacity());
        entity.setManager(targetManager);

        shelterRepository.save(entity);

        auditLogService.log(
                "SHELTER_UPDATED",
                "SHELTER",
                shelterId.toString(),
                Map.of(
                    "previousName", previousName,
                    "newName", entity.getName(),
                    "previousMunicipality", previousMunicipality,
                    "newMunicipality", entity.getMunicipality(),
                    "previousCapacity", previousCapacity,
                    "newCapacity", entity.getCapacity(),
                    "previousManagerId", previousManagerId != null ? previousManagerId : "NONE",
                    "newManagerId", entity.getManager() != null ? entity.getManager().getId() : "NONE"
                )
        );
    }

    // Fshirja e nje shelter-i (vetem ADMIN)
    @Transactional
    public void deleteShelter(Long shelterId, Long currentUserId) {
        requireAdmin(currentUserId);

        ShelterEntity entity = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Shelter-i me id " + shelterId + " nuk u gjet."));

        auditLogService.log(
                "SHELTER_DELETED",
                "SHELTER",
                shelterId.toString(),
                Map.of(
                "name", entity.getName(),
                "municipality", entity.getMunicipality(),
                "capacity", entity.getCapacity(),
                "managerId", entity.getManager() != null ? entity.getManager().getId() : "NONE"
                )
        );

        shelterRepository.delete(entity);
    }

    // Leximi i te gjitha shelter-eve
    @Transactional(readOnly = true)
    public List<ShelterEntity> getAllShelters(Long currentUserId) {
        getAuthorizedUser(currentUserId);
        return shelterRepository.findAll();
    }

    // Leximi i nje shelter-i sipas id
    @Transactional(readOnly = true)
    public ShelterEntity getShelterById(Long shelterId, Long currentUserId) {
        getAuthorizedUser(currentUserId);
        return shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Shelter-i me id " + shelterId + " nuk u gjet."));
    }

    @Transactional(readOnly = true)
    public ShelterEntity getMyShelter(Long currentUserId) {
        UserEntity user = getAuthorizedUser(currentUserId);
        if (user.getRole() != RoleEnum.STAFF) {
            throw new SecurityException("Vetëm stafi ka qasje në këtë faqe.");
        }

        StaffEntity staff = staffRepository.findByUser_Id(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Përdoruesi me id " + currentUserId + " nuk ka profil stafi."));

        if (staff.getJobTitle() != JobTitleEnum.SHELTER_MANAGER) {
            throw new SecurityException("Vetëm menaxheri i strehimores ka qasje në këtë faqe.");
        }

        return shelterRepository.findByManager_Id(staff.getId())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Nuk jeni caktuar ende si menaxher i asnjë strehimoreje."));
    }

    @Transactional(readOnly = true)
    public long countDogsInShelter(Long shelterId) {
        return dogRepository.countByShelterIdAndStatusIn(
                shelterId,
                List.of(DogStatusEnum.IN_SHELTER, DogStatusEnum.PENDING_ADOPTION));
    }

    private UserEntity getAuthorizedUser(Long currentUserId) {
        if (currentUserId == null) {
            throw new IllegalArgumentException("Header-i X-User-Id mungon ose është i pavlefshëm.");
        }
        return userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Përdoruesi me id " + currentUserId + " nuk u gjet."));
    }

    private void requireAdmin(Long currentUserId) {
        UserEntity user = getAuthorizedUser(currentUserId);
        if (user.getRole() != RoleEnum.ADMIN) {
            throw new SecurityException("Vetëm ADMIN ka të drejtë të kryejë këtë veprim mbi shelter-at.");
        }
    }

    @Transactional(readOnly = true)
    public String getShelterNameById(Long shelterId) {
        if (shelterId == null)
            return "Pa strehimore";
        return shelterRepository.findById(shelterId)
                .map(ShelterEntity::getName)
                .orElse("E panjohur");
    }

    @Transactional(readOnly = true)
    public List<ShelterResponse> getAllSheltersForFrontend() {
        return shelterRepository.findAll().stream().map(shelter -> {
            String managerName = "Pa menaxher";
            if (shelter.getManager() != null && shelter.getManager().getUser() != null) {
                managerName = shelter.getManager().getUser().getFullName();
            }

            return new ShelterResponse(
                    shelter.getId(),
                    shelter.getName(),
                    shelter.getMunicipality(),
                    shelter.getCapacity(),
                    managerName,
                    countDogsInShelter(shelter.getId()));
        }).collect(Collectors.toList());
    }
}