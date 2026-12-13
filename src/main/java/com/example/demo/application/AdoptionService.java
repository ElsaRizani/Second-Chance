package com.example.demo.application;

import com.example.demo.domain.AdoptionApplication;
import com.example.demo.infrastructure.*;
import com.example.demo.domain.AdoptionContract;
import com.example.demo.domain.ApplicationStatusEnum;
import com.example.demo.domain.DogStatusEnum;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.application.dto.AdoptionApplicationResponse;
import java.util.stream.Collectors;
import java.util.List;

@Service
public class AdoptionService {

    private final AdoptionApplicationRepository applicationRepository;
    private final AdoptionContractRepository contractRepository;
    private final DogRepository dogRepository;
    private final CitizenProfileRepository citizenRepository;
    private final NotificationService notificationService;

    public AdoptionService(AdoptionApplicationRepository applicationRepository,
                           AdoptionContractRepository contractRepository,
                           DogRepository dogRepository,
                           CitizenProfileRepository citizenRepository,
                           NotificationService notificationService) {
        this.applicationRepository = applicationRepository;
        this.contractRepository = contractRepository;
        this.dogRepository = dogRepository;
        this.citizenRepository = citizenRepository;
        this.notificationService = notificationService;
    }

    // njofton qytetarin qe ka aplikuar
    private void notifyApplicant(AdoptionApplicationEntity application, String title, String message) {
        CitizenProfileEntity citizen = application.getCitizen();
        if (citizen == null || citizen.getUserid() == null) return;
        notificationService.notify(citizen.getUserid().getId(), title, message);
    }

    // workflow 1: e bejme submit nje aplikacion per adoptim te nje qeni
    @Transactional
    public void submitApplication(Long dogId, Long citizenId, String reason, Boolean hasYard, Boolean hasOtherPets) {

        DogEntity dog = dogRepository.findById(dogId)
                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

        if (dog.getStatus() != DogStatusEnum.IN_SHELTER
                && dog.getStatus() != DogStatusEnum.PENDING_ADOPTION) {
            throw new IllegalStateException("Qeni nuk eshte i disponueshem per aplikim.");
        }

        CitizenProfileEntity citizen = citizenRepository.findById(citizenId)
                .orElseThrow(() -> new IllegalArgumentException("Qytetari nuk u gjet."));

        AdoptionApplication app = new AdoptionApplication(null, dogId, citizenId);

        AdoptionApplicationEntity entity = new AdoptionApplicationEntity();
        entity.setDog(dog);
        entity.setCitizen(citizen);
        entity.setStatus(app.getStatus());
        entity.setApplicationDate(app.getApplicationDate());

        entity.setReason(reason);
        entity.setHasYard(hasYard);
        entity.setHasOtherPets(hasOtherPets);

        if (applicationRepository.existsByDogIdAndCitizenIdAndStatus(dogId, citizenId, ApplicationStatusEnum.DOREZUAR)) {
            throw new IllegalArgumentException("Keni nje aplikim aktiv per kete qen!");
        }

        applicationRepository.save(entity);

        dog.setStatus(DogStatusEnum.PENDING_ADOPTION);
        dogRepository.save(dog);
    }

    // workflow 2: e aprovojme aplikacioning, > e krijojme kontraten, > qeni adoptohet
    @Transactional
    public void approveApplication(Long applicationId, boolean feePaid) {

        AdoptionApplicationEntity entity = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Aplikimi nuk u gjet."));

        AdoptionApplication app = new AdoptionApplication(
                entity.getId(),
                entity.getDog().getId(),
                entity.getCitizen().getId());
        app.setStatus(entity.getStatus());
        app.approve();

        AdoptionContract contract = new AdoptionContract(null, entity.getId(), feePaid);
        contract.finalizeContract();

        DogEntity dog = entity.getDog();
        List<AdoptionApplicationEntity> otherPendingApplications = applicationRepository
                .findByDog_IdAndStatusAndIdNot(
                        dog.getId(), ApplicationStatusEnum.DOREZUAR, entity.getId());

        entity.setStatus(app.getStatus());
        applicationRepository.save(entity);

        AdoptionContractEntity contractEntity = new AdoptionContractEntity();
        contractEntity.setApplication(entity);
        contractEntity.setContractDate(contract.getContractDate());
        contractEntity.setFeePaid(contract.getFeePaid());
        contractEntity.setStatus(contract.getStatus());
        contractRepository.save(contractEntity);

        for (AdoptionApplicationEntity otherApplication : otherPendingApplications) {
            AdoptionApplication otherApp = new AdoptionApplication(
                    otherApplication.getId(),
                    dog.getId(),
                    otherApplication.getCitizen().getId());
            otherApp.setStatus(otherApplication.getStatus());
            otherApp.reject();
            otherApplication.setStatus(otherApp.getStatus());
            applicationRepository.save(otherApplication);
            notifyApplicant(otherApplication, "Aplikimi u refuzua",
                    dog.getName() + " u adoptua nga një familje tjetër. Faleminderit për interesimin!");
        }

        dog.setStatus(DogStatusEnum.ADOPTED);
        dogRepository.save(dog);

        notifyApplicant(entity, "Aplikimi u aprovua",
                "Aplikimi juaj për adoptimin e " + dog.getName() + " u aprovua. Urime!");
    }

    // workflow 3: e refuzojme aplikimin dhe nese nuk ka aplikime te tjera, e kthejme qenin ne strehimore
    @Transactional
    public void rejectApplication(Long applicationId) {
        AdoptionApplicationEntity entity = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Aplikimi nuk u gjet."));

        DogEntity dog = entity.getDog();
        List<AdoptionApplicationEntity> otherPendingApplications = applicationRepository
                .findByDog_IdAndStatusAndIdNot(
                        dog.getId(), ApplicationStatusEnum.DOREZUAR, entity.getId());

        AdoptionApplication app = new AdoptionApplication(
                entity.getId(),
                dog.getId(),
                entity.getCitizen().getId());
        app.setStatus(entity.getStatus());
        app.reject();

        entity.setStatus(app.getStatus());
        applicationRepository.save(entity);

        if (otherPendingApplications.isEmpty() && dog.getStatus() != DogStatusEnum.ADOPTED) {
            dog.setStatus(DogStatusEnum.IN_SHELTER);
            dogRepository.save(dog);
        }

        notifyApplicant(entity, "Aplikimi u refuzua",
                "Aplikimi juaj për adoptimin e " + dog.getName() + " nuk u aprovua.");
    }
    public List<AdoptionApplicationResponse> getAllApplicationsForFrontend() {
        return applicationRepository.findAll().stream().map(app -> new AdoptionApplicationResponse(
            app.getId(),
            app.getApplicationDate() != null ? app.getApplicationDate().toString() : null,
            app.getStatus() != null ? app.getStatus().toString() : null,
            app.getCitizen() != null ? app.getCitizen().getId() : null,
            // Kontrollo nëse CitizenProfileEntity e ka emrin si getFullName() apo getName()
            app.getCitizen() != null ? app.getCitizen().getUserid().getFullName() : "I panjohur",
            app.getDog() != null ? app.getDog().getId() : null,
            app.getDog() != null ? app.getDog().getName() : "I panjohur"
        )).collect(Collectors.toList());
    }
}