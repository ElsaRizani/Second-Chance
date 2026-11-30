package com.example.demo.application;

import com.example.demo.domain.DogSponsorship;
import com.example.demo.domain.DogSponsorshipStatusEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.DogSponsorshipEntity;
import com.example.demo.infrastructure.DogSponsorshipRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
public class DogSponsorshipService {

    private static final Set<String> SUPPORTED_CURRENCIES = Set.of("EUR", "USD", "ALL");

    private final DogSponsorshipRepository sponsorshipRepository;
    private final CitizenProfileRepository citizenRepository;
    private final DogRepository dogRepository;

    public DogSponsorshipService(DogSponsorshipRepository sponsorshipRepository,
                                 CitizenProfileRepository citizenRepository,
                                 DogRepository dogRepository) {
        this.sponsorshipRepository = sponsorshipRepository;
        this.citizenRepository = citizenRepository;
        this.dogRepository = dogRepository;
    }

    // Workflow 1: Fillimi i sponsorizimit mujor per nje qen
    @Transactional
    public DogSponsorshipEntity startSponsorship(Long citizenId, Long dogId, BigDecimal monthlyAmount, String currency) {
        validateMonthlyAmountAndCurrency(monthlyAmount, currency);

        CitizenProfileEntity citizen = citizenRepository.findById(citizenId)
                .orElseThrow(() -> new IllegalArgumentException("Qytetari nuk u gjet."));

        DogEntity dog = dogRepository.findById(dogId)
                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));

        DogSponsorship domainSponsorship = new DogSponsorship(null, citizenId, dogId, monthlyAmount, currency.toUpperCase());

        DogSponsorshipEntity entity = new DogSponsorshipEntity();
        entity.setCitizen(citizen);
        entity.setDog(dog);
        entity.setMonthlyAmount(domainSponsorship.getMonthlyAmount());
        entity.setCurrency(domainSponsorship.getCurrency());
        entity.setStatus(DogSponsorshipStatusEnum.ACTIVE.name());
        entity.setStartDate(domainSponsorship.getStartDate());

        return sponsorshipRepository.save(entity);
    }

    // Workflow 2: Pauzimi i sponsorizimit
    @Transactional
    public DogSponsorshipEntity pauseSponsorship(Long sponsorshipId) {
        DogSponsorshipEntity entity = findSponsorshipOrThrow(sponsorshipId);

        if (!DogSponsorshipStatusEnum.ACTIVE.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Sponsorizimi mund te pauzohet vetem kur eshte ACTIVE. Statusi aktual: " + entity.getStatus()
            );
        }

        entity.setStatus(DogSponsorshipStatusEnum.PAUSED.name());
        return sponsorshipRepository.save(entity);
    }

    // Workflow 3: Rifillimi i sponsorizimit
    @Transactional
    public DogSponsorshipEntity resumeSponsorship(Long sponsorshipId) {
        DogSponsorshipEntity entity = findSponsorshipOrThrow(sponsorshipId);

        if (!DogSponsorshipStatusEnum.PAUSED.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Sponsorizimi mund te rifilloje vetem kur eshte PAUSED. Statusi aktual: " + entity.getStatus()
            );
        }

        entity.setStatus(DogSponsorshipStatusEnum.ACTIVE.name());
        return sponsorshipRepository.save(entity);
    }

    // Workflow 4: Anulimi i sponsorizimit
    @Transactional
    public DogSponsorshipEntity cancelSponsorship(Long sponsorshipId) {
        DogSponsorshipEntity entity = findSponsorshipOrThrow(sponsorshipId);

        if (DogSponsorshipStatusEnum.CANCELLED.name().equals(entity.getStatus())) {
            throw new IllegalStateException("Sponsorizimi eshte tashme i anuluar.");
        }

        entity.setStatus(DogSponsorshipStatusEnum.CANCELLED.name());
        return sponsorshipRepository.save(entity);
    }

    public List<DogSponsorshipEntity> getAllSponsorships() {
        return sponsorshipRepository.findAll();
    }

    private DogSponsorshipEntity findSponsorshipOrThrow(Long sponsorshipId) {
        return sponsorshipRepository.findById(sponsorshipId)
                .orElseThrow(() -> new IllegalArgumentException("Sponsorizimi nuk u gjet."));
    }

    private void validateMonthlyAmountAndCurrency(BigDecimal monthlyAmount, String currency) {
        if (monthlyAmount == null || monthlyAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Shuma mujore e sponsorizimit duhet te jete me e madhe se 0.");
        }
        if (currency == null || !SUPPORTED_CURRENCIES.contains(currency.toUpperCase())) {
            throw new IllegalArgumentException("Valuta nuk mbeshtetet: " + currency);
        }
    }
}