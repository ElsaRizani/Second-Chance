package com.example.demo.application;

import com.example.demo.domain.InKindDonation;
import com.example.demo.domain.InKindDonationStatusEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.InKindDonationEntity;
import com.example.demo.infrastructure.InKindDonationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class InKindDonationService {

    // stafi e vendos gjendjen "CRITICAL" te detajet e qenit kur qeni ka rast emergjent
    private static final String CRITICAL_HEALTH = "CRITICAL";

    private final InKindDonationRepository inKindDonationRepository;
    private final DogRepository dogRepository;
    private final AccessControlService accessControl;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public InKindDonationService(InKindDonationRepository inKindDonationRepository,
                                 DogRepository dogRepository,
                                 AccessControlService accessControl,
                                 NotificationService notificationService,
                                 AuditLogService auditLogService) {
        this.inKindDonationRepository = inKindDonationRepository;
        this.dogRepository = dogRepository;
        this.accessControl = accessControl;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    // Workflow 1: Dorëzimi i një donacioni në natyrë (ushqim, batanije, barna, etj.) per nje qen ne gjendje kritike
    @Transactional
    public InKindDonationEntity submitInKindDonation(Long userId, Long dogId, String itemName, Integer quantity, String unit) {
        if (itemName == null || itemName.isBlank()) {
            throw new IllegalArgumentException("Emri i artikullit nuk mund te jete bosh.");
        }
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Sasia duhet te jete me e madhe se 0.");
        }
        if (unit == null || unit.isBlank()) {
            throw new IllegalArgumentException("Njesia matese nuk mund te jete bosh.");
        }

        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);

        if (dogId == null) {
            throw new IllegalArgumentException("Zgjidhni qenin per te cilin dhuroni.");
        }
        DogEntity dog = dogRepository.findById(dogId)
                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));
        if (!CRITICAL_HEALTH.equals(dog.getHealthCondition())) {
            throw new IllegalStateException("Donacionet ne natyre pranohen vetem per qen ne gjendje kritike.");
        }

        InKindDonation domainDonation = new InKindDonation(null, citizen.getId(), itemName, quantity, unit);

        InKindDonationEntity entity = new InKindDonationEntity();
        entity.setCitizen(citizen);
        entity.setDog(dog);
        entity.setItemName(domainDonation.getItemName());
        entity.setQuantity(domainDonation.getQuantity());
        entity.setUnit(domainDonation.getUnit());
        entity.setStatus(InKindDonationStatusEnum.PENDING.name());
        entity.setDonatedDate(domainDonation.getDonatedDate());
        InKindDonationEntity saved = inKindDonationRepository.save(entity);

        auditLogService.log(
            "IN_KIND_DONATION_CREATED",
            "IN_KIND_DONATION",
            saved.getId().toString(),
            Map.of(
                "citizenId", citizen.getId(),
                "dogId", dog.getId(),
                "itemName", saved.getItemName(),
                "quantity", saved.getQuantity(),
                "unit", saved.getUnit()
            )
        );

        // stafi duhet me dit qe me e pranu
        notificationService.notifyStaff("Donacion i ri në natyrë",
                citizen.getUserid().getFullName() + " dhuroi " + quantity + " " + unit + " " + itemName.trim()
                        + " për " + dog.getName() + ". Shënoje si të pranuar kur të vijë.");
        return saved;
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
        InKindDonationEntity saved = inKindDonationRepository.save(entity);

        auditLogService.log(
            "IN_KIND_DONATION_RECEIVED",
            "IN_KIND_DONATION",
            saved.getId().toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "itemName", entity.getItemName(),
                "quantity", entity.getQuantity(),
                "previousStatus", InKindDonationStatusEnum.PENDING.name(),
                "newStatus", InKindDonationStatusEnum.RECEIVED.name()
            )
        );

        notificationService.notify(entity.getCitizen().getUserid().getId(),
                "Donacioni në natyrë u pranua",
                "Strehimorja i pranoi " + entity.getQuantity() + " " + entity.getUnit() + " " + entity.getItemName()
                        + " për " + entity.getDog().getName() + ". Faleminderit!");
        return saved;
    }

    // Workflow 3: Qytetari anulon donacionin e vet, vetem para se ta pranoje stafi
    @Transactional
    public InKindDonationEntity cancelInKindDonation(Long userId, Long id) {
        InKindDonationEntity entity = getMyInKindDonation(userId, id);

        if (!InKindDonationStatusEnum.PENDING.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Donacioni nuk mund te anulohet. Statusi aktual eshte: " + entity.getStatus()
            );
        }

        entity.setStatus(InKindDonationStatusEnum.CANCELLED.name());
        InKindDonationEntity saved = inKindDonationRepository.save(entity);

        auditLogService.log(
            "IN_KIND_DONATION_CANCELLED",
            "IN_KIND_DONATION",
            saved.getId().toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "itemName", entity.getItemName(),
                "quantity", entity.getQuantity(),
                "previousStatus", InKindDonationStatusEnum.PENDING.name(),
                "newStatus", InKindDonationStatusEnum.CANCELLED.name()
            )
        );

        return saved;
    }

    @Transactional(readOnly = true)
    public List<InKindDonationEntity> getMyInKindDonations(Long userId) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        return inKindDonationRepository.findByCitizen_IdOrderByIdDesc(citizen.getId());
    }

    @Transactional(readOnly = true)
    public List<InKindDonationEntity> getAllInKindDonations() {
        return inKindDonationRepository.findAllByOrderByIdDesc();
    }

    // i njejti mesazh edhe kur donacioni eshte i dikujt tjeter
    private InKindDonationEntity getMyInKindDonation(Long userId, Long id) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        InKindDonationEntity entity = inKindDonationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni material nuk u gjet."));
        if (!entity.getCitizen().getId().equals(citizen.getId())) {
            throw new IllegalArgumentException("Donacioni material nuk u gjet.");
        }
        return entity;
    }
}