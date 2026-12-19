package com.example.demo.application;

import com.example.demo.domain.DogSponsorship;
import com.example.demo.domain.DogSponsorshipStatusEnum;
import com.example.demo.domain.DogStatusEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.DogEntity;
import com.example.demo.infrastructure.DogRepository;
import com.example.demo.infrastructure.DogSponsorshipEntity;
import com.example.demo.infrastructure.DogSponsorshipRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

// versioni i thjeshte: paguhet vetem muaji i pare me Stripe, pastaj sponsorizimi behet ACTIVE
@Service
public class DogSponsorshipService {

    private static final String PENDING = DogSponsorshipStatusEnum.PENDING.name();
    private static final String ACTIVE = DogSponsorshipStatusEnum.ACTIVE.name();
    private static final String PAUSED = DogSponsorshipStatusEnum.PAUSED.name();
    private static final String CANCELLED = DogSponsorshipStatusEnum.CANCELLED.name();

    private final DogSponsorshipRepository sponsorshipRepository;
    private final DogRepository dogRepository;
    private final AccessControlService accessControl;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public DogSponsorshipService(DogSponsorshipRepository sponsorshipRepository,
                                 DogRepository dogRepository,
                                 AccessControlService accessControl,
                                 NotificationService notificationService,
                                 AuditLogService auditLogService) {
        this.sponsorshipRepository = sponsorshipRepository;
        this.dogRepository = dogRepository;
        this.accessControl = accessControl;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    // Workflow 1: krijohet si PENDING, behet ACTIVE vetem pasi webhook-u konfirmon pagesen
    @Transactional
    public DogSponsorshipEntity startSponsorship(Long userId, Long dogId, BigDecimal monthlyAmount, BigDecimal confirmAmount) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        BigDecimal amount = DonationService.validateAmount(monthlyAmount, confirmAmount);

        if (dogId == null) {
            throw new IllegalArgumentException("Zgjidhni qenin qe doni ta sponsorizoni.");
        }
        DogEntity dog = dogRepository.findById(dogId)
                .orElseThrow(() -> new IllegalArgumentException("Qeni nuk u gjet."));
        if (dog.getStatus() != DogStatusEnum.IN_SHELTER) {
            throw new IllegalStateException("Mund te sponsorizohen vetem qente qe jane ne strehimore.");
        }
        if (sponsorshipRepository.existsByCitizen_IdAndDog_IdAndStatusIn(citizen.getId(), dogId, List.of(ACTIVE, PAUSED))) {
            throw new IllegalStateException("E keni tashme nje sponsorizim per kete qen.");
        }

        DogSponsorship domainSponsorship = new DogSponsorship(null, citizen.getId(), dogId, amount, DonationService.CURRENCY);

        DogSponsorshipEntity entity = new DogSponsorshipEntity();
        entity.setCitizen(citizen);
        entity.setDog(dog);
        entity.setMonthlyAmount(domainSponsorship.getMonthlyAmount());
        entity.setCurrency(domainSponsorship.getCurrency());
        entity.setStatus(PENDING);
        entity.setStartDate(domainSponsorship.getStartDate());

        return sponsorshipRepository.save(entity);
    }

    // thirret nga webhook-u
    @Transactional
    public DogSponsorshipEntity activateAfterPayment(Long sponsorshipId) {
        DogSponsorshipEntity entity = findSponsorshipOrThrow(sponsorshipId);
        requireStatus(entity, PENDING, "aktivizohet");
        entity.setStatus(ACTIVE);
        DogSponsorshipEntity saved = sponsorshipRepository.save(entity);
        auditLogService.log(
            "SPONSORSHIP_ACTIVATED",
            "DOG_SPONSORSHIP",
            sponsorshipId.toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "monthlyAmount", entity.getMonthlyAmount(),
                "previousStatus", PENDING,
                "newStatus", ACTIVE
            )
        );

        notificationService.notify(entity.getCitizen().getUserid().getId(),
                "Sponsorizimi u aktivizua",
                "Tani je sponsor i " + entity.getDog().getName() + " me "
                        + entity.getMonthlyAmount() + " € në muaj. Faleminderit!");
        notificationService.notifyStaff("Sponsorizim i ri",
                entity.getCitizen().getUserid().getFullName() + " po e sponsorizon " + entity.getDog().getName()
                        + " me " + entity.getMonthlyAmount() + " € në muaj.");
        return saved;
    }

    // thirret nga webhook-u kur pagesa deshton ose sesioni skadon
    @Transactional
    public DogSponsorshipEntity failAfterPayment(Long sponsorshipId) {
        DogSponsorshipEntity entity = findSponsorshipOrThrow(sponsorshipId);
        requireStatus(entity, PENDING, "anulohet");
        entity.setStatus(CANCELLED);
        auditLogService.log(
            "SPONSORSHIP_PAYMENT_FAILED",
            "DOG_SPONSORSHIP",
            sponsorshipId.toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "previousStatus", PENDING,
                "newStatus", CANCELLED
            )
        );
        return sponsorshipRepository.save(entity);
    }

    // Workflow 2: Pauzimi i sponsorizimit
    @Transactional
    public DogSponsorshipEntity pauseSponsorship(Long userId, Long sponsorshipId) {
        DogSponsorshipEntity entity = getMySponsorship(userId, sponsorshipId);
        requireStatus(entity, ACTIVE, "pauzohet");
        entity.setStatus(PAUSED);
        auditLogService.log(
            "SPONSORSHIP_PAUSED",
            "DOG_SPONSORSHIP",
            sponsorshipId.toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "previousStatus", ACTIVE,
                "newStatus", PAUSED
            )
        );
        return sponsorshipRepository.save(entity);
    }

    // Workflow 3: Rifillimi i sponsorizimit
    @Transactional
    public DogSponsorshipEntity resumeSponsorship(Long userId, Long sponsorshipId) {
        DogSponsorshipEntity entity = getMySponsorship(userId, sponsorshipId);
        requireStatus(entity, PAUSED, "rifilloje");
        entity.setStatus(ACTIVE);
        auditLogService.log(
            "SPONSORSHIP_RESUMED",
            "DOG_SPONSORSHIP",
            sponsorshipId.toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "previousStatus", PAUSED,
                "newStatus", ACTIVE
            )
        );
        return sponsorshipRepository.save(entity);
    }

    // Workflow 4: Anulimi, edhe PENDING (sesionin ne stripe e mbyll PaymentService)
    @Transactional
    public DogSponsorshipEntity cancelSponsorship(Long userId, Long sponsorshipId) {
        DogSponsorshipEntity entity = getMySponsorship(userId, sponsorshipId);
        if (CANCELLED.equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Sponsorizimi nuk mund te anulohet. Statusi aktual eshte: " + entity.getStatus());
        }
        String previousStatus = entity.getStatus();
        entity.setStatus(CANCELLED);
        DogSponsorshipEntity saved = sponsorshipRepository.save(entity);

        auditLogService.log(
            "SPONSORSHIP_CANCELLED",
            "DOG_SPONSORSHIP",
            sponsorshipId.toString(),
            Map.of(
                "citizenId", entity.getCitizen().getId(),
                "dogId", entity.getDog().getId(),
                "previousStatus", previousStatus,
                "newStatus", CANCELLED
            )
        );

        return saved;
    }

    @Transactional(readOnly = true)
    public List<DogSponsorshipEntity> getMySponsorships(Long userId) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        return sponsorshipRepository.findByCitizen_IdOrderByIdDesc(citizen.getId());
    }

    @Transactional(readOnly = true)
    public List<DogSponsorshipEntity> getAllSponsorships() {
        return sponsorshipRepository.findAllByOrderByIdDesc();
    }

    // i njejti mesazh edhe kur sponsorizimi eshte i dikujt tjeter
    private DogSponsorshipEntity getMySponsorship(Long userId, Long sponsorshipId) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        DogSponsorshipEntity entity = findSponsorshipOrThrow(sponsorshipId);
        if (!entity.getCitizen().getId().equals(citizen.getId())) {
            throw new IllegalArgumentException("Sponsorizimi nuk u gjet.");
        }
        return entity;
    }

    private DogSponsorshipEntity findSponsorshipOrThrow(Long sponsorshipId) {
        return sponsorshipRepository.findById(sponsorshipId)
                .orElseThrow(() -> new IllegalArgumentException("Sponsorizimi nuk u gjet."));
    }

    private void requireStatus(DogSponsorshipEntity entity, String expected, String action) {
        if (!expected.equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Sponsorizimi nuk mund te " + action + ". Statusi aktual eshte: " + entity.getStatus());
        }
    }
}
