package com.example.demo.application;

import com.example.demo.application.dto.DogPhotoResponse;
import com.example.demo.application.dto.DogResponse;
import com.example.demo.domain.Dog;
import com.example.demo.domain.DogStatusEnum;
import com.example.demo.domain.RoleEnum;
import com.example.demo.domain.SurrenderStatusEnum;
import com.example.demo.infrastructure.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DogService {
    private final DogRepository dogRepository;
    private final DogPhotoRepository dogPhotoRepository;
    private final CaptureRecordRepository captureRecordRepository;
    private final SurrenderRecordRepository surrenderRecordRepository;
    private final ShelterService shelterService;
    private final AdoptionApplicationRepository adoptionApplicationRepository;
    private final UserRepository userRepository;
    private final ShelterRepository shelterRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final MedicalRecordRepository medicalRecordRepository;

    public DogService(DogRepository dogRepository, DogPhotoRepository dogPhotoRepository,
            CaptureRecordRepository captureRecordRepository, SurrenderRecordRepository surrenderRecordRepository,
            ShelterService shelterService, AdoptionApplicationRepository adoptionApplicationRepository,
            UserRepository userRepository, ShelterRepository shelterRepository,
            NotificationService notificationService, AuditLogService auditLogService,
            MedicalRecordRepository medicalRecordRepository) {
        this.notificationService = notificationService;
        this.dogRepository = dogRepository;
        this.dogPhotoRepository = dogPhotoRepository;
        this.captureRecordRepository = captureRecordRepository;
        this.surrenderRecordRepository = surrenderRecordRepository;
        this.shelterService = shelterService;
        this.adoptionApplicationRepository = adoptionApplicationRepository;
        this.userRepository = userRepository;
        this.shelterRepository = shelterRepository;
        this.auditLogService = auditLogService;
        this.medicalRecordRepository = medicalRecordRepository;
    }

    @Transactional(readOnly = true)
    public DogEntity getDogById(Long id) {
        return dogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Qeni me ID " + id + " nuk u gjet."));
    }

    @Transactional(readOnly = true)
    public DogResponse getDogResponseById(Long id) {
        return toDogResponse(getDogById(id));
    }

    @Transactional
    public Long registerDogFromCapture(String name, String breed, int estimatedAge, String healthCondition,
            Long shelterId, Long captureId) {
        CaptureRecordEntity capture = captureRecordRepository.findById(captureId)
                .orElseThrow(() -> new IllegalArgumentException("Capture nuk u gjet."));

        if (dogRepository.existsByNameAndBreed(name, breed)) {
            throw new IllegalArgumentException("Ky qen ekziston tashme ne databaze!");
        }

        Dog dog = new Dog(null, name, breed, estimatedAge, DogStatusEnum.PENDING_VERIFICATION, healthCondition,
                shelterId);

        DogEntity entity = new DogEntity();
        entity.setName(dog.getName());
        entity.setBreed(dog.getBreed());
        entity.setEstimatedAge(dog.getEstimatedAge());
        entity.setStatus(dog.getStatus());
        entity.setHealthCondition(dog.getHealthCondition());
        entity.setShelterId(dog.getShelterId());
        entity.setCaptureRecord(capture);
        entity.setOriginType("CAPTURE");
        entity.setOriginNotes("Regjistruar nga kapja #" + capture.getId());
        entity.setIntakeDate(LocalDate.now());
        DogEntity saved = dogRepository.save(entity);

        auditLogService.log(
                "DOG_REGISTERED_FROM_CAPTURE",
                "DOG",
                saved.getId().toString(),
                Map.of(
                        "dogId", saved.getId(),
                        "dogName", saved.getName(),
                        "breed", saved.getBreed(),
                        "captureId", capture.getId(),
                        "shelterId", shelterId,
                        "originType", "CAPTURE"));

        return saved.getId();
    }

    @Transactional
    public Long registerDogFromSurrender(String name, String breed, int estimatedAge, String healthCondition,
            Long shelterId, Long surrenderId) {
        SurrenderRecordEntity surrender = surrenderRecordRepository.findById(surrenderId)
                .orElseThrow(() -> new IllegalArgumentException("Surrender nuk u gjet."));

        if (dogRepository.existsByNameAndBreed(name, breed)) {
            throw new IllegalArgumentException("Ky qen ekziston tashme ne databaze!");
        }

        Dog dog = new Dog(null, name, breed, estimatedAge, DogStatusEnum.IN_SHELTER, healthCondition, shelterId);

        DogEntity entity = new DogEntity();
        entity.setName(dog.getName());
        entity.setBreed(dog.getBreed());
        entity.setEstimatedAge(dog.getEstimatedAge());
        entity.setStatus(dog.getStatus());
        entity.setHealthCondition(dog.getHealthCondition());
        entity.setShelterId(dog.getShelterId());
        entity.setSurrenderRecord(surrender);
        entity.setOriginType("SURRENDER");
        entity.setOriginNotes("Regjistruar nga dorezimi #" + surrender.getId());
        entity.setIntakeDate(LocalDate.now());

        Long dogId = dogRepository.save(entity).getId();
        auditLogService.log(
                "DOG_REGISTERED_FROM_SURRENDER",
                "DOG",
                dogId.toString(),
                Map.of(
                        "dogId", dogId,
                        "dogName", entity.getName(),
                        "breed", entity.getBreed(),
                        "surrenderId", surrender.getId(),
                        "shelterId", shelterId,
                        "originType", "SURRENDER"));

        if (surrender.getCitizen() != null && surrender.getCitizen().getUserid() != null) {
            notificationService.notify(surrender.getCitizen().getUserid().getId(),
                    "Dorëzimi u regjistrua",
                    "Qeni që dorëzuat me emrin " + dog.getName()
                            + " u regjistrua dhe është në pritje të verifikimit veterinar.");
        }

        return dogId;
    }

    @Transactional
    public void addPhoto(Long dogId, String url, boolean primary) {
        DogEntity dog = dogRepository.findById(dogId)
                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

        if (primary) {
            List<DogPhotoEntity> existing = dogPhotoRepository.findByDogId(dogId);
            for (DogPhotoEntity p : existing) {
                if (p.isPrimary()) {
                    p.setPrimary(false);
                    dogPhotoRepository.save(p);
                }
            }
        }

        DogPhotoEntity photo = new DogPhotoEntity();
        photo.setDog(dog);
        photo.setImageUrl(url);
        photo.setPrimary(primary);
        dogPhotoRepository.save(photo);
    }

    @Transactional(readOnly = true)
    public List<String> getPhotoUrls(Long dogId) {
        return dogPhotoRepository.findByDogId(dogId).stream()
                .map(DogPhotoEntity::getImageUrl)
                .toList();
    }

    @Transactional
    public void setPrimaryPhoto(Long dogId, Long photoId) {
        List<DogPhotoEntity> photos = dogPhotoRepository.findByDogId(dogId);
        for (DogPhotoEntity p : photos) {
            boolean isTarget = p.getId().equals(photoId);
            if (p.isPrimary() != isTarget) {
                p.setPrimary(isTarget);
                dogPhotoRepository.save(p);
            }
        }
    }

    @Transactional
    public void deletePhoto(Long dogId, Long photoId) {
        DogPhotoEntity photo = dogPhotoRepository.findById(photoId)
                .orElseThrow(() -> new IllegalArgumentException("Fotoja nuk u gjet."));
        if (!photo.getDog().getId().equals(dogId)) {
            throw new IllegalArgumentException("Fotoja nuk i perket ketij qeni.");
        }
        dogPhotoRepository.delete(photo);
    }

    @Transactional(readOnly = true)
    public List<DogEntity> getPublicDogs() {
        return dogRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<DogEntity> getDogsOfMyShelter(Long currentUserId) {
        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);
        return dogRepository.findByShelterId(shelter.getId());
    }

    @Transactional
    public Long registerCapturedDogInMyShelter(Long currentUserId, String name, String breed,
            int estimatedAge, String healthCondition, Long captureId) {

        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);

        if (captureId == null) {
            throw new IllegalArgumentException("Kapja (captureId) është e detyrueshme.");
        }
        if (dogRepository.existsByCaptureRecord_Id(captureId)) {
            throw new IllegalStateException("Qeni nga kjo kapje është regjistruar tashmë në strehimore.");
        }

        long dogsInShelter = shelterService.countDogsInShelter(shelter.getId());
        if (dogsInShelter >= shelter.getCapacity()) {
            throw new IllegalStateException("Strehimorja është plot. Nuk ka vend për qen të ri.");
        }

        Long dogId = registerDogFromCapture(name, breed, estimatedAge, healthCondition, shelter.getId(), captureId);

        captureRecordRepository.findById(captureId)
                .map(CaptureRecordEntity::getStrayReport)
                .map(StrayReportEntity::getPhotoURL)
                .filter(url -> !url.isBlank())
                .ifPresent(url -> addPhoto(dogId, url, true));

        return dogId;
    }

    @Transactional
    public Long registerSurrenderedDogInMyShelter(
        Long currentUserId,
        String name,
        String breed,
        int estimatedAge,
        String healthCondition,
        Long surrenderId) {

        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);

        SurrenderRecordEntity surrender = surrenderRecordRepository.findById(surrenderId).orElseThrow(() -> new IllegalArgumentException("Dorëzimi nuk u gjet."));
        if (surrender.getStatus() != SurrenderStatusEnum.APPROVED) {
            throw new IllegalStateException(
                "Qeni duhet të ekzaminohet dhe aprovohet nga veterineri para regjistrimit në strehimore."
            );
        }

        if (surrender.getStatus() != SurrenderStatusEnum.APPROVED) {
            throw new IllegalStateException("Qeni duhet të ekzaminohet dhe miratohet nga veterineri.");
        }

        if (!medicalRecordRepository.existsBySurrenderRecord_Id(surrenderId)) {
            throw new IllegalStateException("Nuk ekziston raporti mjekësor për këtë dorëzim.");
        }

        if (dogRepository.existsBySurrenderRecord_Id(surrenderId)) {
            throw new IllegalStateException("Qeni nga ky dorëzim është regjistruar tashmë.");
        }

        long dogsInShelter = shelterService.countDogsInShelter(shelter.getId());

        if (dogsInShelter >= shelter.getCapacity()) {
            throw new IllegalStateException("Strehimorja është plot.");
        }

        return registerDogFromSurrender(
            name,
            breed,
            estimatedAge,
            healthCondition,
            shelter.getId(),
            surrenderId);
    }

    @Transactional(readOnly = true)
    public List<DogResponse> getAllDogsForFrontend() {
        return dogRepository.findAll().stream().map(this::toDogResponse).collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public Long createDogByAdmin(Long currentUserId, String name, String breed, int estimatedAge,
            String healthCondition, Long shelterId) {
        UserEntity user = userRepository.findById(currentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User nuk u gjet."));

        if (user.getRole() != RoleEnum.ADMIN) {
            throw new SecurityException("Vetëm Admini mund të kryejë këtë veprim.");
        }

        ShelterEntity shelter = shelterRepository.findById(shelterId)
                .orElseThrow(() -> new IllegalArgumentException("Strehëtoria nuk u gjet."));

        Dog dog = new Dog(null, name, breed, estimatedAge, DogStatusEnum.IN_SHELTER, healthCondition, shelterId);

        DogEntity entity = new DogEntity();
        entity.setName(dog.getName());
        entity.setBreed(dog.getBreed());
        entity.setEstimatedAge(dog.getEstimatedAge());
        entity.setStatus(dog.getStatus());
        entity.setHealthCondition(dog.getHealthCondition());
        entity.setShelterId(dog.getShelterId());
        entity.setOriginType("ADMIN_MANUAL");
        entity.setOriginNotes("Regjistruar direkt nga administratori");
        entity.setIntakeDate(LocalDate.now());
        DogEntity saved = dogRepository.save(entity);

        auditLogService.log(
                "DOG_CREATED_BY_ADMIN",
                "DOG",
                saved.getId().toString(),
                Map.of(
                        "dogId", saved.getId(),
                        "dogName", saved.getName(),
                        "breed", saved.getBreed(),
                        "shelterId", shelterId,
                        "originType", "ADMIN_MANUAL"));

        return saved.getId();
    }

    @Transactional
    public void deleteDog(Long id) {
        DogEntity dog = dogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Qeni me ID " + id + " nuk u gjet."));

        if (adoptionApplicationRepository.existsByDogId(id)) {
            throw new IllegalStateException("Ky qen ka aplikime për adoptim dhe nuk mund të fshihet.");
        }

        dogPhotoRepository.deleteAll(dogPhotoRepository.findByDogId(id));
        dogRepository.delete(dog);
    }

    private DogResponse toDogResponse(DogEntity dog) {
        String shelterName = "Pa strehimore";
        if (dog.getShelterId() != null) {
            shelterName = shelterService.getShelterNameById(dog.getShelterId());
        }

        Long captureRecordId = dog.getCaptureRecord() != null ? dog.getCaptureRecord().getId() : null;
        Long surrenderRecordId = dog.getSurrenderRecord() != null ? dog.getSurrenderRecord().getId() : null;

        String resolvedOriginType = dog.getOriginType();
        if (resolvedOriginType == null || resolvedOriginType.isBlank()) {
            if (captureRecordId != null) {
                resolvedOriginType = "CAPTURE";
            } else if (surrenderRecordId != null) {
                resolvedOriginType = "SURRENDER";
            }
        }

        String primaryPhotoUrl = null;
        List<DogPhotoEntity> photos = dogPhotoRepository.findByDogId(dog.getId());
        if (photos != null && !photos.isEmpty()) {
            primaryPhotoUrl = photos.stream()
                    .filter(DogPhotoEntity::isPrimary)
                    .findFirst()
                    .orElse(photos.get(0))
                    .getImageUrl();
        }

        return new DogResponse(
                dog.getId(),
                dog.getName(),
                dog.getBreed(),
                dog.getEstimatedAge(),
                dog.getHealthCondition(),
                dog.getStatus().toString(),
                dog.getShelterId(),
                shelterName,
                resolvedOriginType,
                dog.getOriginNotes(),
                dog.getIntakeDate(),
                captureRecordId,
                surrenderRecordId,
                primaryPhotoUrl);
    }

    @Transactional
    public void updateDog(Long id, String name, String breed, int age, String health) {
        DogEntity dog = dogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Qeni me ID " + id + " nuk u gjet."));

        String previousName = dog.getName();
        String previousBreed = dog.getBreed();
        int previousAge = dog.getEstimatedAge();
        String previousHealth = dog.getHealthCondition();

        dog.setName(name);
        dog.setBreed(breed);
        dog.setEstimatedAge(age);
        dog.setHealthCondition(health);
        dogRepository.save(dog);

        auditLogService.log(
                "DOG_UPDATED",
                "DOG",
                id.toString(),
                Map.of(
                        "previousName", previousName,
                        "newName", dog.getName(),
                        "previousBreed", previousBreed,
                        "newBreed", dog.getBreed(),
                        "previousAge", previousAge,
                        "newAge", dog.getEstimatedAge(),
                        "previousHealth", previousHealth != null ? previousHealth : "",
                        "newHealth", dog.getHealthCondition() != null ? dog.getHealthCondition() : ""));
    }

    @Transactional(readOnly = true)
    public List<com.example.demo.application.dto.DogPhotoResponse> getDogPhotos(Long dogId) {
        return dogPhotoRepository.findByDogId(dogId).stream()
                .map(com.example.demo.application.dto.DogPhotoResponse::fromEntity)
                .collect(java.util.stream.Collectors.toList());
    }
}