package com.example.demo.application;

import com.example.demo.domain.Dog;
import com.example.demo.domain.DogStatusEnum;
import com.example.demo.infrastructure.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DogService {
    private final DogRepository dogRepository;
    private final DogPhotoRepository dogPhotoRepository;
    private final CaptureRecordRepository captureRecordRepository;
    private final SurrenderRecordRepository surrenderRecordRepository;
    private final ShelterService shelterService;

    public DogService(DogRepository dogRepository, DogPhotoRepository dogPhotoRepository,
            CaptureRecordRepository captureRecordRepository, SurrenderRecordRepository surrenderRecordRepository,
            ShelterService shelterService) {
        this.dogRepository = dogRepository;
        this.dogPhotoRepository = dogPhotoRepository;
        this.captureRecordRepository = captureRecordRepository;
        this.surrenderRecordRepository = surrenderRecordRepository;
        this.shelterService = shelterService;
    }

    // regjistrimi i nje qeni te ri ne strehe nga capture
    @Transactional
    public Long registerDogFromCapture(String name, String breed, int estimatedAge, String healthCondition,
            Long shelterId, Long captureId) {
        CaptureRecordEntity capture = captureRecordRepository.findById(captureId)
                .orElseThrow(() -> new IllegalArgumentException("Capture nuk u gjet."));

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
        entity.setCaptureRecord(capture);

        return dogRepository.save(entity).getId();

    }

    // regjistrimi i nje qeni nga surrenderRecords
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

        return dogRepository.save(entity).getId();
    }

    //shtimi i nje fotoje per nje qen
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

    // Leximi i qenve qe shfaqen publikisht (ne strehe ose ne proces adoptimi)
    @Transactional(readOnly = true)
    public List<DogEntity> getPublicDogs() {
        return dogRepository.findAll().stream()
                .filter(d -> d.getStatus() == DogStatusEnum.IN_SHELTER
                        || d.getStatus() == DogStatusEnum.PENDING_ADOPTION)
                .toList();
    }

    // Te gjithe qente e strehimores se menaxherit te kycur
    @Transactional(readOnly = true)
    public List<DogEntity> getDogsOfMyShelter(Long currentUserId) {
        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);
        return dogRepository.findByShelterId(shelter.getId());
    }

    // Menaxheri regjistron ne strehimoren e tij nje qen te kapur
    @Transactional
    public Long registerCapturedDogInMyShelter(Long currentUserId, String name, String breed,
            int estimatedAge, String healthCondition, Long captureId) {

        // Strehimorja merret nga menaxheri i kycur, jo nga klienti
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

        return registerDogFromCapture(name, breed, estimatedAge, healthCondition, shelter.getId(), captureId);
    }

    @Transactional
    public Long registerSurrenderedDogInMyShelter(Long currentUserId, String name, String breed,
            int estimatedAge, String healthCondition, Long surrenderId) {

        ShelterEntity shelter = shelterService.getMyShelter(currentUserId);

        if (surrenderId == null) {
            throw new IllegalArgumentException("Dorëzimi (surrenderId) është i detyrueshëm.");
        }
        if (dogRepository.existsBySurrenderRecord_Id(surrenderId)) {
            throw new IllegalStateException("Qeni nga ky dorëzim është regjistruar tashmë në strehimore.");
        }

        long dogsInShelter = shelterService.countDogsInShelter(shelter.getId());
        if (dogsInShelter >= shelter.getCapacity()) {
            throw new IllegalStateException("Strehimorja është plot. Nuk ka vend për qen të ri.");
        }

        return registerDogFromSurrender(name, breed, estimatedAge, healthCondition, shelter.getId(), surrenderId);
    }
}