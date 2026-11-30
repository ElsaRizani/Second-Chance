package com.example.demo.application;

import com.example.demo.domain.Donation;
import com.example.demo.domain.DonationStatusEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.DonationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
public class DonationService {

    private static final Set<String> SUPPORTED_CURRENCIES = Set.of("EUR", "USD", "ALL");

    private final DonationRepository donationRepository;
    private final CitizenProfileRepository citizenRepository;

    public DonationService(DonationRepository donationRepository,
                           CitizenProfileRepository citizenRepository) {
        this.donationRepository = donationRepository;
        this.citizenRepository = citizenRepository;
    }

    // Workflow 1: Krijimi i nje donacioni fillestar (ne statusin PENDING)
    @Transactional
    public DonationEntity createDonation(Long citizenId, BigDecimal amount, String currency) {
        validateAmountAndCurrency(amount, currency);

        CitizenProfileEntity citizen = citizenRepository.findById(citizenId)
                .orElseThrow(() -> new IllegalArgumentException("Qytetari nuk u gjet."));

        Donation domainDonation = new Donation(null, citizenId, amount, currency.toUpperCase());

        DonationEntity entity = new DonationEntity();
        entity.setCitizen(citizen);
        entity.setAmount(domainDonation.getAmount());
        entity.setCurrency(domainDonation.getCurrency());
        entity.setStatus(DonationStatusEnum.PENDING.name());
        entity.setDonationDate(domainDonation.getDonationDate());

        return donationRepository.save(entity);
    }

    // Workflow 2: Donacioni behet COMPLETED vetem pasi konfirmohet pagesa
    @Transactional
    public DonationEntity completeDonationAfterPayment(Long donationId) {
        DonationEntity entity = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni nuk u gjet."));

        if (!DonationStatusEnum.PENDING.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Donacioni nuk mund te kompletohet. Statusi aktual eshte: " + entity.getStatus()
            );
        }

        entity.setStatus(DonationStatusEnum.COMPLETED.name());
        return donationRepository.save(entity);
    }

    // Workflow 3: Anulimi i nje donacioni qe ende nuk eshte kompletuar
    @Transactional
    public DonationEntity cancelDonation(Long donationId) {
        DonationEntity entity = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni nuk u gjet."));

        if (DonationStatusEnum.COMPLETED.name().equals(entity.getStatus())) {
            throw new IllegalStateException("Nuk mund te anulohet nje donacion i kompletuar.");
        }

        entity.setStatus(DonationStatusEnum.CANCELLED.name());
        return donationRepository.save(entity);
    }

    public List<DonationEntity> getAllDonations() {
        return donationRepository.findAll();
    }

    private void validateAmountAndCurrency(BigDecimal amount, String currency) {
        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Shuma e donacionit duhet te jete me e madhe se 0.");
        }
        if (currency == null || !SUPPORTED_CURRENCIES.contains(currency.toUpperCase())) {
            throw new IllegalArgumentException("Valuta nuk mbeshtetet: " + currency);
        }
    }
}