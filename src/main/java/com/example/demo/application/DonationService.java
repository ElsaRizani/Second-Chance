package com.example.demo.application;

import com.example.demo.domain.Donation;
import com.example.demo.domain.DonationStatusEnum;
import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.DonationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@Service
public class DonationService {

    public static final String CURRENCY = "EUR";
    public static final BigDecimal MIN_AMOUNT = new BigDecimal("0.50");
    // kufiri i Stripe
    public static final BigDecimal MAX_AMOUNT = new BigDecimal("999999.99");

    private final DonationRepository donationRepository;
    private final AccessControlService accessControl;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public DonationService(DonationRepository donationRepository,
                           AccessControlService accessControl,
                           NotificationService notificationService,
                           AuditLogService auditLogService) {
        this.donationRepository = donationRepository;
        this.accessControl = accessControl;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    // Workflow 1: Krijimi i nje donacioni fillestar (ne statusin PENDING)
    @Transactional
    public DonationEntity createDonation(Long userId, BigDecimal amount, BigDecimal confirmAmount) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        BigDecimal validAmount = validateAmount(amount, confirmAmount);

        Donation domainDonation = new Donation(null, citizen.getId(), validAmount, CURRENCY);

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
        DonationEntity saved = donationRepository.save(entity);
        auditLogService.log(
            "DONATION_COMPLETED",
            "DONATION",
            donationId.toString(),
            Map.of(
                "donationId", donationId,
                "citizenId", entity.getCitizen().getId(),
                "amount", entity.getAmount(),
                "currency", entity.getCurrency(),
                "previousStatus", "PENDING",
                "newStatus", "COMPLETED"
            )
        );

        notificationService.notify(entity.getCitizen().getUserid().getId(),
                "Donacioni u krye",
                "Donacioni prej " + entity.getAmount() + " € u pranua me sukses. Faleminderit për ndihmën!");
        notificationService.notifyStaff("Donacion i ri",
                entity.getCitizen().getUserid().getFullName() + " dhuroi " + entity.getAmount() + " €.");
        return saved;
    }

    // Donacioni behet FAILED kur pagesa deshton ose sesioni i Stripe skadon
    @Transactional
    public DonationEntity failDonationAfterPayment(Long donationId) {
        DonationEntity entity = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni nuk u gjet."));

        if (!DonationStatusEnum.PENDING.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Donacioni nuk mund te shenohet si i deshtuar. Statusi aktual eshte: " + entity.getStatus()
            );
        }

        entity.setStatus(DonationStatusEnum.FAILED.name());
        auditLogService.log(
            "DONATION_FAILED",
            "DONATION",
            donationId.toString(),
            Map.of(
                "donationId", donationId,
                "citizenId", entity.getCitizen().getId(),
                "amount", entity.getAmount(),
                "previousStatus", "PENDING",
                "newStatus", "FAILED"
            )
        );
        return donationRepository.save(entity);
    }

    // Workflow 3: qytetari anulon donacionin e vet, vetem kur eshte PENDING
    // sesionin ne stripe e mbyll PaymentService
    @Transactional
    public DonationEntity cancelMyDonation(Long userId, Long donationId) {
        DonationEntity entity = getMyDonation(userId, donationId);

        if (!DonationStatusEnum.PENDING.name().equals(entity.getStatus())) {
            throw new IllegalStateException(
                    "Donacioni nuk mund te anulohet. Statusi aktual eshte: " + entity.getStatus()
            );
        }

        entity.setStatus(DonationStatusEnum.CANCELLED.name());
        auditLogService.log(
            "DONATION_CANCELLED",
            "DONATION",
            donationId.toString(),
            Map.of(
                "donationId", donationId,
                "citizenId", entity.getCitizen().getId(),
                "amount", entity.getAmount(),
                "previousStatus", "PENDING",
                "newStatus", "CANCELLED"
            )
        );

        return donationRepository.save(entity);
    }

    // Donacionet e qytetarit te kycur, me te rejat ne fillim
    @Transactional(readOnly = true)
    public List<DonationEntity> getMyDonations(Long userId) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        return donationRepository.findByCitizen_IdOrderByIdDesc(citizen.getId());
    }

    // Nje donacion i vetem, vetem nese i perket qytetarit te kycur (p.sh. per faqen e suksesit)
    @Transactional(readOnly = true)
    public DonationEntity getMyDonation(Long userId, Long donationId) {
        CitizenProfileEntity citizen = accessControl.requireCitizen(userId);
        DonationEntity donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni nuk u gjet."));
        // I njejti mesazh edhe kur donacioni eshte i dikujt tjeter, qe te mos zbulojme qe ekziston
        if (!donation.getCitizen().getId().equals(citizen.getId())) {
            throw new IllegalArgumentException("Donacioni nuk u gjet.");
        }
        return donation;
    }

    @Transactional(readOnly = true)
    public List<DonationEntity> getAllDonations() {
        return donationRepository.findAllByOrderByIdDesc();
    }

    // verifikimi i dyfishte i shumes, perdoret edhe te sponsorizimi
    static BigDecimal validateAmount(BigDecimal amount, BigDecimal confirmAmount) {
        if (amount == null || confirmAmount == null) {
            throw new IllegalArgumentException("Shuma dhe konfirmimi i shumes jane te detyrueshme.");
        }
        if (amount.compareTo(confirmAmount) != 0) {
            throw new IllegalArgumentException("Shuma e konfirmuar nuk perputhet me shumen.");
        }
        if (amount.stripTrailingZeros().scale() > 2) {
            throw new IllegalArgumentException("Shuma mund te kete me se shumti 2 shifra pas presjes.");
        }
        if (amount.compareTo(MIN_AMOUNT) < 0) {
            throw new IllegalArgumentException("Shuma minimale eshte 0.50 EUR.");
        }
        if (amount.compareTo(MAX_AMOUNT) > 0) {
            throw new IllegalArgumentException("Shuma maksimale eshte 999999.99 EUR.");
        }
        return amount.setScale(2, RoundingMode.UNNECESSARY);
    }
}