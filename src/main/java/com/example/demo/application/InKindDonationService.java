package com.example.demo.application;

import com.example.demo.domain.InKindDonation;
import com.example.demo.domain.InKindDonationStatusEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.CitizenProfileRepository;
import com.example.demo.infrastructure.InKindDonationEntity;
import com.example.demo.infrastructure.InKindDonationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InKindDonationService {

    private final InKindDonationRepository inKindDonationRepository;
    private final CitizenProfileRepository citizenRepository;

    public InKindDonationService(InKindDonationRepository inKindDonationRepository,
                                 CitizenProfileRepository citizenRepository) {
        this.inKindDonationRepository = inKindDonationRepository;
        this.citizenRepository = citizenRepository;
    }

    // Workflow 1: Dorëzimi i një donacioni në natyrë (ushqim, batanije, barna, etj.)
    @Transactional
    public InKindDonationEntity submitInKindDonation(Long citizenId, String itemName, Integer quantity, String unit) {
        if (itemName == null || itemName.isBlank()) {
            throw new IllegalArgumentException("Emri i artikullit nuk mund te jete bosh.");
        }
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Sasia duhet te jete me e madhe se 0.");
        }
        if (unit == null || unit.isBlank()) {
            throw new IllegalArgumentException("Njesia matese nuk mund te jete bosh.");
        }

        CitizenProfileEntity citizen = citizenRepository.findById(citizenId)
                .orElseThrow(() -> new IllegalArgumentException("Qytetari nuk u gjet."));

        InKindDonation domainDonation = new InKindDonation(null, citizenId, itemName, quantity, unit);

        InKindDonationEntity entity = new InKindDonationEntity();
        entity.setCitizen(citizen);
        entity.setItemName(domainDonation.getItemName());
        entity.setQuantity(domainDonation.getQuantity());
        entity.setUnit(domainDonation.getUnit());
        entity.setStatus(InKindDonationStatusEnum.PENDING.name());
        entity.setDonatedDate(domainDonation.getDonatedDate());

        return inKindDonationRepository.save(entity);
    }

    // Workflow 2: Streha konfirmon se e ka pranuar donacionin material
    @Transactional
    public InKindDonationEntity markAsReceived(Long id) {
        InKindDonationEntity entity = inKindDonationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni material nuk u gjet."));

        if (!InKindDonationStatusEnum.PENDING.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Donacioni nuk mund te shenohet si i pranuar. Statusi aktual eshte: " + entity.getStatus()
            );
        }

        entity.setStatus(InKindDonationStatusEnum.RECEIVED.name());
        return inKindDonationRepository.save(entity);
    }

    // Workflow 3: Anulimi i donacionit në natyrë
    @Transactional
    public InKindDonationEntity cancelInKindDonation(Long id) {
        InKindDonationEntity entity = inKindDonationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni material nuk u gjet."));

        if (InKindDonationStatusEnum.RECEIVED.name().equals(entity.getStatus())) {
            throw new IllegalStateException("Nuk mund te anulohet nje donacion qe eshte pranuar.");
        }

        entity.setStatus(InKindDonationStatusEnum.CANCELLED.name());
        return inKindDonationRepository.save(entity);
    }

    public List<InKindDonationEntity> getAllInKindDonations() {
        return inKindDonationRepository.findAll();
    }
}