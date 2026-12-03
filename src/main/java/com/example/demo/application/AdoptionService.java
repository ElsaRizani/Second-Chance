package com.example.demo.application;

import com.example.demo.domain.AdoptionApplication;
import com.example.demo.infrastructure.*;
import com.example.demo.domain.AdoptionContract;
import com.example.demo.domain.ApplicationStatusEnum;
import com.example.demo.domain.DogStatusEnum;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdoptionService {
        private final AdoptionApplicationRepository applicationRepository;
        private final AdoptionContractRepository contractRepository;
        private final DogRepository dogRepository;
        private final CitizenProfileRepository citizenRepository;

        public AdoptionService(AdoptionApplicationRepository applicationRepository,
                        AdoptionContractRepository contractRepository,
                        DogRepository dogRepository,
                        CitizenProfileRepository citizenRepository) {
                this.applicationRepository = applicationRepository;
                this.contractRepository = contractRepository;
                this.dogRepository = dogRepository;
                this.citizenRepository = citizenRepository;
        }

        // workflow 1: e bejme submit nje aplikacion per adoptim te nje qeni
        @Transactional
        public void submitApplication(Long dogId, Long citizenId) {

                // e gjejme qenin
                DogEntity dog = dogRepository.findById(dogId)
                                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

                if (dog.getStatus() != DogStatusEnum.IN_SHELTER
                                && dog.getStatus() != DogStatusEnum.PENDING_ADOPTION) {
                        throw new IllegalStateException("Qeni nuk eshte i disponueshem per aplikim.");
                }

                // e gjejme qytetarin
                CitizenProfileEntity citizen = citizenRepository.findById(citizenId)
                                .orElseThrow(() -> new IllegalArgumentException("Qytetari nuk u gjet."));

                // e krijojme domain me rregullat qe i ka(te biznesit)
                AdoptionApplication app = new AdoptionApplication(null, dogId, citizenId);

                // e krijojme entitetin dhe mapojme te dhenat nga domain
                AdoptionApplicationEntity entity = new AdoptionApplicationEntity();
                entity.setDog(dog);
                entity.setCitizen(citizen);
                entity.setStatus(app.getStatus());
                entity.setApplicationDate(app.getApplicationDate());

                if (applicationRepository.existsByDogIdAndCitizenIdAndStatus(dogId, citizenId,
                                ApplicationStatusEnum.DOREZUAR)) {
                        throw new IllegalArgumentException("Keni nje aplikim aktiv per kete qen!");
                }
                // e ruajme procesin
                applicationRepository.save(entity);

                dog.setStatus(DogStatusEnum.PENDING_ADOPTION);
                dogRepository.save(dog);
        }

        // workflow 2: e aprovojme aplikacioning, > e krijojme kontraten, > qeni
        // adoptohet
        @Transactional
        public void approveApplication(Long applicationId, boolean feePaid) {

                // e gjejme aplikimin ne databaze
                AdoptionApplicationEntity entity = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new IllegalArgumentException("Aplikimi nuk u gjet."));

                // e krijojme domain-in dhe e aprovojme (rregulli i biznesit)
                AdoptionApplication app = new AdoptionApplication(
                                entity.getId(),
                                entity.getDog().getId(),
                                entity.getCitizen().getId());
                app.setStatus(entity.getStatus());
                app.approve();

                // krijojme kontraten (rregulli i biznesit prej domain)
                AdoptionContract contract = new AdoptionContract(null, entity.getId(), feePaid);
                contract.finalizeContract();

                DogEntity dog = entity.getDog();
                List<AdoptionApplicationEntity> otherPendingApplications = applicationRepository
                                .findByDog_IdAndStatusAndIdNot(
                                                dog.getId(), ApplicationStatusEnum.DOREZUAR, entity.getId());

                // e ruajme statusin e ri te aplikimit
                entity.setStatus(app.getStatus());
                applicationRepository.save(entity);

                // mapojme te dhenat e kontrates dhe e ruajme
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
                }

                dog.setStatus(DogStatusEnum.ADOPTED);
                dogRepository.save(dog);
        }

        // kjo metode e refuzon aplikimin dhe nese nuk ka aplikime te tjera per qenin, e
        // kthen statusin e qeni ne IN_SHELTER
        @Transactional
        public void rejectApplication(Long applicationId) {
                AdoptionApplicationEntity entity = applicationRepository.findById(applicationId)
                                .orElseThrow(() -> new IllegalArgumentException("Aplikimi nuk u gjet."));
                // e krijojme domain-in dhe e refuzojme (rregulli i biznesit)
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
                // e ruajme statusin e ri te aplikimit
                entity.setStatus(app.getStatus());
                applicationRepository.save(entity);
                // nese nuk ka aplikime te tjera per qenin, e kthen statusin e qeni ne
                // IN_SHELTER
                if (otherPendingApplications.isEmpty() && dog.getStatus() != DogStatusEnum.ADOPTED) {
                        dog.setStatus(DogStatusEnum.IN_SHELTER);
                        dogRepository.save(dog);
                }
        }
}