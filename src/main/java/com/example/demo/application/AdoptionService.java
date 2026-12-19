package com.example.demo.application;

import com.example.demo.application.NotificationService;
import com.example.demo.application.dto.AdoptionApplicationResponse;
import com.example.demo.domain.AdoptionApplication;
import com.example.demo.domain.AdoptionContract;
import com.example.demo.domain.ApplicationStatusEnum;
import com.example.demo.domain.DogStatusEnum;
import com.example.demo.domain.RoleEnum;
import com.example.demo.infrastructure.AdoptionApplicationEntity;
import com.example.demo.infrastructure.AdoptionApplicationRepository;
import com.example.demo.infrastructure.AdoptionContractEntity;
import com.example.demo.infrastructure.AdoptionContractRepository;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.ShelterEntity;
import com.example.demo.infrastructure.UserEntity;
import com.example.demo.infrastructure.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdoptionService {

        private final AdoptionApplicationRepository applicationRepository;
        private final AdoptionContractRepository contractRepository;
        private final DogRepository dogRepository;
        private final CitizenProfileRepository citizenRepository;
        private final ShelterService shelterService;
        private final UserRepository userRepository;
        private final NotificationService notificationService;
        private final AuditLogService auditLogService;

        public AdoptionService(AdoptionApplicationRepository applicationRepository,
                        AdoptionContractRepository contractRepository,
                        DogRepository dogRepository,
                        CitizenProfileRepository citizenRepository,
                        ShelterService shelterService,
                        UserRepository userRepository,
                        NotificationService notificationService,
                        AuditLogService auditLogService) {
                this.applicationRepository = applicationRepository;
                this.contractRepository = contractRepository;
                this.dogRepository = dogRepository;
                this.citizenRepository = citizenRepository;
                this.shelterService = shelterService;
                this.userRepository = userRepository;
                this.notificationService = notificationService;
                this.auditLogService = auditLogService;
        }

        // njofton qytetarin qe ka aplikuar
        private void notifyApplicant(AdoptionApplicationEntity application, String title, String message) {
                CitizenProfileEntity citizen = application.getCitizen();
                if (citizen == null || citizen.getUserid() == null)
                        return;
                notificationService.notify(citizen.getUserid().getId(), title, message);
        }

        private void rejectOtherPendingApplications(DogEntity dog, Long acceptedApplicationId) {
                List<AdoptionApplicationEntity> otherPendingApplications = applicationRepository
                                .findByDog_IdAndStatusAndIdNot(
                                                dog.getId(), ApplicationStatusEnum.DOREZUAR, acceptedApplicationId);

                for (AdoptionApplicationEntity otherApplication : otherPendingApplications) {
                        AdoptionApplication otherApp = new AdoptionApplication(
                                        otherApplication.getId(),
                                        dog.getId(),
                                        otherApplication.getCitizen().getId());
                        otherApp.setStatus(otherApplication.getStatus());
                        otherApp.reject();
                        otherApplication.setStatus(otherApp.getStatus());
                        applicationRepository.save(otherApplication);
                        auditLogService.log(
                                "ADOPTION_APPLICATION_AUTO_REJECTED",
                                "ADOPTION_APPLICATION",
                                otherApplication.getId().toString(),
                                Map.of(
                                        "dogId", dog.getId(),
                                        "dogName", dog.getName(),
                                        "reason", "Another application was accepted",
                                        "acceptedApplicationId", acceptedApplicationId
                                )
                        );
                        notifyApplicant(otherApplication, "Aplikimi u refuzua",
                                        dog.getName() + " u zgjodh për adoptim nga një aplikues tjetër. Faleminderit për interesimin!");
                }
        }

        // workflow 1: e bejme submit nje aplikacion per adoptim te nje qeni
        @Transactional
        public void submitApplication(Long dogId, Long citizenUserId, String reason, Boolean hasYard,
                        Boolean hasOtherPets) {

                DogEntity dog = dogRepository.findById(dogId)
                                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

                if (dog.getStatus() != DogStatusEnum.IN_SHELTER
                                && dog.getStatus() != DogStatusEnum.PENDING_ADOPTION) {
                        throw new IllegalStateException("Qeni nuk eshte i disponueshem per aplikim.");
                }

                CitizenProfileEntity citizen = citizenRepository.findAll().stream()
                                .filter(c -> c.getUserid() != null && citizenUserId != null
                                                && citizenUserId.equals(c.getUserid().getId()))
                                .findFirst()
                                .orElseGet(() -> citizenRepository.findById(citizenUserId)
                                                .orElseThrow(() -> new IllegalArgumentException(
                                                                "Qytetari nuk u gjet.")));

                Long actualCitizenProfileId = citizen.getId();

                if (applicationRepository.existsByDogIdAndCitizenIdAndStatus(dogId, actualCitizenProfileId,
                                ApplicationStatusEnum.DOREZUAR)) {
                        throw new IllegalArgumentException("Keni nje aplikim aktiv per kete qen!");
                }

                AdoptionApplication app = new AdoptionApplication(null, dogId, actualCitizenProfileId);

                AdoptionApplicationEntity entity = new AdoptionApplicationEntity();
                entity.setDog(dog);
                entity.setCitizen(citizen);
                entity.setStatus(app.getStatus());
                entity.setApplicationDate(app.getApplicationDate());

                entity.setReason(reason);
                entity.setHasYard(hasYard);
                entity.setHasOtherPets(hasOtherPets);

                applicationRepository.save(entity);
                auditLogService.log(
                        "ADOPTION_APPLICATION_SUBMITTED",
                        "ADOPTION_APPLICATION",
                        entity.getId().toString(),
                        Map.of(
                                "dogId", dog.getId(),
                                "dogName", dog.getName(),
                                "citizenId", citizen.getUserid().getId(),
                                "reason", reason != null ? reason : "",
                                "hasYard", hasYard != null ? hasYard : false,
                                "hasOtherPets", hasOtherPets != null ? hasOtherPets : false
                        )
                );

                dog.setStatus(DogStatusEnum.PENDING_ADOPTION);
                dogRepository.save(dog);
        }

        // workflow 2a: aprovojme aplikimin dhe refuzojme automatikisht aplikimet e
        // tjera ne pritje per te njejtin qen;
        // qeni mbetet ne PENDING_ADOPTION derisa te krijohet/finalizohet kontrata
        @Transactional
        public void approveApplication(Long applicationId, boolean feePaid) {

                AdoptionApplicationEntity entity = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new IllegalArgumentException("Aplikimi nuk u gjet."));

                DogEntity dog = entity.getDog();
                if (dog == null) {
                        throw new IllegalStateException("Aplikimi nuk ka qen të lidhur.");
                }

                AdoptionApplication app = new AdoptionApplication(
                                entity.getId(),
                                dog.getId(),
                                entity.getCitizen().getId());
                app.setStatus(entity.getStatus());
                app.approve();

                entity.setStatus(app.getStatus());
                applicationRepository.save(entity);
                auditLogService.log(
                        "ADOPTION_APPLICATION_APPROVED",
                        "ADOPTION_APPLICATION",
                        entity.getId().toString(),
                        Map.of(
                                "dogId", dog.getId(),
                                "dogName", dog.getName(),
                                "citizenId", entity.getCitizen().getId(),
                                "feePaid", feePaid
                        )
                );

                rejectOtherPendingApplications(dog, entity.getId());

                if (dog.getStatus() != DogStatusEnum.ADOPTED) {
                        dog.setStatus(DogStatusEnum.PENDING_ADOPTION);
                        dogRepository.save(dog);
                }

                notifyApplicant(entity, "Aplikimi u aprovua",
                                "Aplikimi juaj për adoptimin e " + dog.getName()
                                                + " u aprovua. Stafi do t'ju kontaktojë për kontratën.");
        }

        // workflow 2b: krijojme/finalizojme kontraten dhe vetem tani qeni kalon ne
        // ADOPTED
        @Transactional
        public void createContractForApplication(Long applicationId, boolean feePaid, LocalDate contractDate, String notes) {
            AdoptionApplicationEntity entity = applicationRepository.findById(applicationId).orElseThrow(() -> new IllegalArgumentException("Aplikimi nuk u gjet."));

            if (entity.getStatus() != ApplicationStatusEnum.PRANUAR) {
                throw new IllegalStateException("Kontrata mund të krijohet vetëm për aplikimet e pranuara.");
            }

            DogEntity dog = entity.getDog();

            if (dog == null) {
                throw new IllegalStateException("Aplikimi nuk ka qen të lidhur.");
            }

            if (dog.getStatus() == DogStatusEnum.ADOPTED) {
                throw new IllegalStateException("Ky qen është tashmë i adoptuar.");
            }

            boolean contractExists = contractRepository.findAll().stream().anyMatch(c -> c.getApplication() != null && applicationId.equals(c.getApplication().getId()));

            if (contractExists) {
                throw new IllegalStateException("Kontrata për këtë aplikim është krijuar tashmë.");
            }

            AdoptionContract contract = new AdoptionContract(null, entity.getId(), feePaid);

            contract.finalizeContract();

            AdoptionContractEntity contractEntity = new AdoptionContractEntity();
            contractEntity.setApplication(entity);

            contractEntity.setContractDate(contractDate != null ? contractDate : contract.getContractDate());

            contractEntity.setFeePaid(contract.getFeePaid());

            contractEntity.setNotes(notes != null && !notes.isBlank() ? notes.trim() : null);

            contractEntity.setStatus(contract.getStatus());

            AdoptionContractEntity savedContract = contractRepository.save(contractEntity);

            dog.setStatus(DogStatusEnum.ADOPTED);
            dogRepository.save(dog);

            auditLogService.log(
                "ADOPTION_CONTRACT_FINALIZED",
                "ADOPTION_CONTRACT",
                savedContract.getId().toString(),
                Map.of(
                    "applicationId", entity.getId(),
                    "dogId", dog.getId(),
                    "dogName", dog.getName(),
                    "feePaid", savedContract.getFeePaid(),
                    "contractDate", savedContract.getContractDate().toString(),
                    "status", savedContract.getStatus().toString()
                )
            );

            rejectOtherPendingApplications(dog, entity.getId());
            notifyApplicant(entity, "Kontrata e adoptimit u finalizua", "Kontrata për adoptimin e " + dog.getName() + " u finalizua. Urime!");
        }

        // workflow 3: e refuzojme aplikimin dhe nese nuk ka aplikime te tjera, e
        // kthejme qenin ne strehimore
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
                auditLogService.log(
                        "ADOPTION_APPLICATION_REJECTED",
                        "ADOPTION_APPLICATION",
                        entity.getId().toString(),
                        Map.of(
                                "dogId", dog.getId(),
                                "dogName", dog.getName(),
                                "citizenId", entity.getCitizen().getId()
                        )
                );

                if (otherPendingApplications.isEmpty() && dog.getStatus() != DogStatusEnum.ADOPTED) {
                        dog.setStatus(DogStatusEnum.IN_SHELTER);
                        dogRepository.save(dog);
                }

                notifyApplicant(entity, "Aplikimi u refuzua",
                                "Aplikimi juaj për adoptimin e " + dog.getName() + " nuk u aprovua.");
        }

        private AdoptionApplicationResponse toResponse(AdoptionApplicationEntity app) {
                Long citizenUserId = (app.getCitizen() != null && app.getCitizen().getUserid() != null)
                                ? app.getCitizen().getUserid().getId()
                                : null;

                String citizenFullName = (app.getCitizen() != null && app.getCitizen().getUserid() != null)
                                ? app.getCitizen().getUserid().getFullName()
                                : "I panjohur";

                Long shelterId = (app.getDog() != null) ? app.getDog().getShelterId() : null;
                String shelterName = (shelterId != null)
                                ? shelterService.getShelterNameById(shelterId)
                                : "Pa strehimore";

                return new AdoptionApplicationResponse(
                                app.getId(),
                                app.getApplicationDate() != null ? app.getApplicationDate().toString() : null,
                                app.getStatus() != null ? app.getStatus().toString() : null,
                                citizenUserId,
                                citizenFullName,
                                app.getDog() != null ? app.getDog().getId() : null,
                                app.getDog() != null ? app.getDog().getName() : "I panjohur",
                                shelterId,
                                shelterName,
                                app.getReason(),
                                app.getHasYard(),
                                app.getHasOtherPets());
        }

        @Transactional(readOnly = true)
        public List<AdoptionApplicationResponse> getAllApplicationsForFrontend() {
                return applicationRepository.findAll().stream()
                                .map(this::toResponse)
                                .collect(Collectors.toList());
        }

        @Transactional(readOnly = true)
        public List<AdoptionApplicationResponse> getApplicationsForViewer(Long viewerUserId) {
                if (viewerUserId == null) {
                        return getAllApplicationsForFrontend();
                }

                UserEntity viewer = userRepository.findById(viewerUserId).orElse(null);
                if (viewer != null && viewer.getRole() == RoleEnum.STAFF) {
                        try {
                                ShelterEntity myShelter = shelterService.getMyShelter(viewerUserId);
                                if (myShelter == null || myShelter.getId() == null) {
                                        return List.of();
                                }

                                Long myShelterId = myShelter.getId();
                                return applicationRepository.findAll().stream()
                                                .filter(app -> app.getDog() != null
                                                                && myShelterId.equals(app.getDog().getShelterId()))
                                                .map(this::toResponse)
                                                .collect(Collectors.toList());
                        } catch (IllegalArgumentException | SecurityException ex) {
                                return List.of();
                        }
                }

                return getAllApplicationsForFrontend();
        }

        @Transactional(readOnly = true)
        public List<AdoptionApplicationResponse> getApplicationsForUser(Long userId) {
                if (userId == null) {
                        return List.of();
                }
                return applicationRepository.findAll().stream()
                                .filter(app -> app.getCitizen() != null
                                                && app.getCitizen().getUserid() != null
                                                && userId.equals(app.getCitizen().getUserid().getId()))
                                .map(this::toResponse)
                                .collect(Collectors.toList());
        }
}