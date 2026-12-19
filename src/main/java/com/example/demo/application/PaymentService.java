package com.example.demo.application;

import com.example.demo.domain.DogSponsorshipStatusEnum;
import com.example.demo.domain.DonationStatusEnum;
import com.example.demo.domain.Payment;
import com.example.demo.domain.PaymentStatusEnum;
import com.example.demo.infrastructure.DogSponsorshipEntity;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.PaymentEntity;
import com.example.demo.infrastructure.PaymentRepository;
import com.example.demo.infrastructure.StripeGateway;
import com.stripe.model.Event;
import com.stripe.model.checkout.Session;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private static final String STRIPE_PAYMENT_METHOD = "STRIPE_CHECKOUT";

    // clientSecret i duhet frontendit me e hap formen e stripe brenda faqes
    public record CheckoutResult(DonationEntity donation, String clientSecret) {}

    public record SponsorshipCheckoutResult(DogSponsorshipEntity sponsorship, String clientSecret) {}

    private final PaymentRepository paymentRepository;
    private final DonationService donationService;
    private final DogSponsorshipService sponsorshipService;
    private final StripeGateway stripeGateway;
    private final AuditLogService auditLogService;

    public PaymentService(PaymentRepository paymentRepository,
                          DonationService donationService,
                          DogSponsorshipService sponsorshipService,
                          StripeGateway stripeGateway,
                          AuditLogService auditLogService) {
        this.paymentRepository = paymentRepository;
        this.donationService = donationService;
        this.sponsorshipService = sponsorshipService;
        this.stripeGateway = stripeGateway;
        this.auditLogService = auditLogService;
    }

    // Workflow 0: Fillimi i donacionit me Stripe Checkout
    @Transactional
    public CheckoutResult startDonationCheckout(Long userId, BigDecimal amount, BigDecimal confirmAmount) {
        DonationEntity donation = donationService.createDonation(userId, amount, confirmAmount);

        String email = donation.getCitizen().getUserid().getEmail();
        Session session = stripeGateway.createDonationCheckout(donation.getId(), toCents(donation.getAmount()), email);

        // transactionId = ID e sesionit ne Stripe
        PaymentEntity payment = newPendingPayment(donation.getId(), session.getId());
        payment.setDonation(donation);
        paymentRepository.save(payment);
        auditLogService.log(
            "DONATION_PAYMENT_STARTED",
            "PAYMENT",
            payment.getId().toString(),
            Map.of(
                "donationId", donation.getId(),
                "amount", donation.getAmount(),
                "stripeSessionId", session.getId()
            )
        );

        return new CheckoutResult(donation, session.getClientSecret());
    }

    // Sponsorizimi: qytetari paguan muajin e pare, webhook-u e ben ACTIVE
    @Transactional
    public SponsorshipCheckoutResult startSponsorshipCheckout(Long userId, Long dogId,
                                                              BigDecimal monthlyAmount, BigDecimal confirmAmount) {
        DogSponsorshipEntity sponsorship = sponsorshipService.startSponsorship(userId, dogId, monthlyAmount, confirmAmount);

        String email = sponsorship.getCitizen().getUserid().getEmail();
        Session session = stripeGateway.createSponsorshipCheckout(
                sponsorship.getId(), toCents(sponsorship.getMonthlyAmount()), email, sponsorship.getDog().getName());

        PaymentEntity payment = newPendingPayment(null, session.getId());
        payment.setDogSponsorship(sponsorship);
        paymentRepository.save(payment);
        auditLogService.log(
            "SPONSORSHIP_PAYMENT_STARTED",
            "PAYMENT",
            payment.getId().toString(),
            Map.of(
                "sponsorshipId", sponsorship.getId(),
                "dogId", sponsorship.getDog().getId(),
                "monthlyAmount", sponsorship.getMonthlyAmount(),
                "stripeSessionId", session.getId()
            )
        );

        return new SponsorshipCheckoutResult(sponsorship, session.getClientSecret());
    }

    // Anulimi: mbyllet sesioni ne stripe qe mos me mujt me u pagu ma vone
    // nese stripe deshton, rollback dhe donacioni mbetet PENDING
    @Transactional
    public DonationEntity cancelDonation(Long userId, Long donationId) {
        DonationEntity donation = donationService.cancelMyDonation(userId, donationId);
        closePendingPayment(paymentRepository.findFirstByDonation_IdOrderByIdDesc(donationId).orElse(null),
                "Donacioni eshte paguar tashme, nuk mund te anulohet.");
        auditLogService.log(
            "DONATION_PAYMENT_CANCELLED",
            "DONATION",
            donationId.toString(),
            Map.of("donationId", donationId)
        );
        return donation;
    }

    // njejt per sponsorizimin, nese ende s'osht pagu muaji i pare
    @Transactional
    public DogSponsorshipEntity cancelSponsorship(Long userId, Long sponsorshipId) {
        DogSponsorshipEntity sponsorship = sponsorshipService.cancelSponsorship(userId, sponsorshipId);
        closePendingPayment(paymentRepository.findFirstByDogSponsorship_IdOrderByIdDesc(sponsorshipId).orElse(null),
                "Muaji i pare eshte paguar tashme, provo perseri pas pak.");
        auditLogService.log(
            "SPONSORSHIP_PAYMENT_CANCELLED",
            "SPONSORSHIP",
            sponsorshipId.toString(),
            Map.of("sponsorshipId", sponsorshipId)
        );
        return sponsorship;
    }

    private void closePendingPayment(PaymentEntity payment, String alreadyPaidMessage) {
        if (payment == null || !PaymentStatusEnum.PENDING.name().equals(payment.getStatus())) {
            return;
        }

        Session session = stripeGateway.retrieveSession(payment.getTransactionId());
        if ("paid".equals(session.getPaymentStatus())) {
            throw new IllegalStateException(alreadyPaidMessage);
        }
        if ("open".equals(session.getStatus())) {
            stripeGateway.expireSession(session);
        }

        payment.setStatus(PaymentStatusEnum.FAILED.name());
        paymentRepository.save(payment);
    }

    private PaymentEntity newPendingPayment(Long donationId, String sessionId) {
        Payment domainPayment = new Payment(null, donationId, sessionId, STRIPE_PAYMENT_METHOD);

        PaymentEntity entity = new PaymentEntity();
        entity.setTransactionId(domainPayment.getTransactionId());
        entity.setPaymentMethod(domainPayment.getPaymentMethod());
        entity.setStatus(PaymentStatusEnum.PENDING.name());
        entity.setPaymentDate(domainPayment.getPaymentDate());
        return entity;
    }

    // Workflow 4: Webhook nga Stripe - e vetmja menyre qe nje donacion/sponsorizim behet i kryer.
    // Idempotent: nese Stripe e dergon te njejtin event dy here, hera e dyte nuk ndryshon asgje.
    @Transactional
    public void handleStripeEvent(Event event) {
        switch (event.getType()) {
            case "checkout.session.completed",
                 "checkout.session.async_payment_succeeded" -> onSessionPaid(stripeGateway.sessionIdFrom(event));
            case "checkout.session.expired",
                 "checkout.session.async_payment_failed" -> onSessionFailed(stripeGateway.sessionIdFrom(event));
            default -> log.debug("Eventi i Stripe {} u injorua.", event.getType());
        }
    }

    private void onSessionPaid(String sessionId) {
        // Nuk i besojme te dhenave te eventit: e lexojme sesionin direkt nga Stripe
        Session session = stripeGateway.retrieveSession(sessionId);

        // Per pagesat e vonuara (p.sh. SEPA) "completed" vjen para parave -> presim async_payment_succeeded
        if (!"paid".equals(session.getPaymentStatus())) {
            log.info("Sesioni {} ende nuk eshte paguar (payment_status={}).", sessionId, session.getPaymentStatus());
            return;
        }

        PaymentEntity payment = findPendingPayment(sessionId);
        if (payment == null) {
            return;
        }

        payment.setStatus(PaymentStatusEnum.SUCCESSFUL.name());
        payment.setStripePaymentIntentId(session.getPaymentIntent());
        paymentRepository.save(payment);
        auditLogService.log(
            "PAYMENT_SUCCESSFUL",
            "PAYMENT",
            payment.getId().toString(),
            Map.of(
                "stripeSessionId", sessionId,
                "stripePaymentIntentId",
                session.getPaymentIntent() != null ? session.getPaymentIntent() : "UNKNOWN",
                "amount", session.getAmountTotal(),
                "currency", session.getCurrency()
            )
        );

        if (payment.getDonation() != null) {
            DonationEntity donation = payment.getDonation();
            warnIfAmountDiffers("donacionin " + donation.getId(), donation.getAmount(), session);
            if (DonationStatusEnum.PENDING.name().equals(donation.getStatus())) {
                donationService.completeDonationAfterPayment(donation.getId());
            } else {
                log.warn("Pagesa {} u krye, por donacioni {} ka statusin {}.",
                        sessionId, donation.getId(), donation.getStatus());
            }
        } else if (payment.getDogSponsorship() != null) {
            DogSponsorshipEntity sponsorship = payment.getDogSponsorship();
            warnIfAmountDiffers("sponsorizimin " + sponsorship.getId(), sponsorship.getMonthlyAmount(), session);
            if (DogSponsorshipStatusEnum.PENDING.name().equals(sponsorship.getStatus())) {
                sponsorshipService.activateAfterPayment(sponsorship.getId());
            } else {
                log.warn("Pagesa {} u krye, por sponsorizimi {} ka statusin {}.",
                        sessionId, sponsorship.getId(), sponsorship.getStatus());
            }
        }
    }

    private void onSessionFailed(String sessionId) {
        Session session = stripeGateway.retrieveSession(sessionId);
        if ("paid".equals(session.getPaymentStatus())) {
            log.warn("Sesioni {} eshte i paguar, nuk shenohet si i deshtuar.", sessionId);
            return;
        }

        PaymentEntity payment = findPendingPayment(sessionId);
        if (payment == null) {
            return;
        }

        payment.setStatus(PaymentStatusEnum.FAILED.name());
        paymentRepository.save(payment);
        auditLogService.log(
            "PAYMENT_FAILED",
            "PAYMENT",
            payment.getId().toString(),
            Map.of(
                "stripeSessionId", sessionId,
                "paymentStatus", session.getPaymentStatus(),
                "sessionStatus", session.getStatus()
            )
        );

        DonationEntity donation = payment.getDonation();
        if (donation != null && DonationStatusEnum.PENDING.name().equals(donation.getStatus())) {
            donationService.failDonationAfterPayment(donation.getId());
        }
        DogSponsorshipEntity sponsorship = payment.getDogSponsorship();
        if (sponsorship != null && DogSponsorshipStatusEnum.PENDING.name().equals(sponsorship.getStatus())) {
            sponsorshipService.failAfterPayment(sponsorship.getId());
        }
    }

    // Kthen null nese pagesa nuk ekziston ose eshte perpunuar me pare (event i perseritur)
    private PaymentEntity findPendingPayment(String sessionId) {
        PaymentEntity payment = paymentRepository.findByTransactionId(sessionId).orElse(null);
        if (payment == null) {
            log.warn("Nuk u gjet pagese per sesionin e Stripe {}.", sessionId);
            return null;
        }
        if (!PaymentStatusEnum.PENDING.name().equals(payment.getStatus())) {
            log.info("Pagesa per sesionin {} eshte perpunuar tashme ({}).", sessionId, payment.getStatus());
            return null;
        }
        return payment;
    }

    // Verifikimi i dyte: shuma e paguar ne Stripe duhet te jete e njejte me shumen ne DB
    private void warnIfAmountDiffers(String what, BigDecimal expectedAmount, Session session) {
        long expectedCents = toCents(expectedAmount);
        Long paidCents = session.getAmountTotal();
        boolean sameCurrency = StripeGateway.CURRENCY.equalsIgnoreCase(session.getCurrency());
        if (paidCents == null || paidCents != expectedCents || !sameCurrency) {
            log.warn("Shuma nuk perputhet per {}: pritej {} cent EUR, u pagua {} cent {}.",
                    what, expectedCents, paidCents, session.getCurrency());
        }
    }

    private static long toCents(BigDecimal amount) {
        return amount.movePointRight(2).longValueExact();
    }

    public List<PaymentEntity> getAllPayments() {
        return paymentRepository.findAllByOrderByIdDesc();
    }

    // vetem pagesat e kryera kane fature
    public List<PaymentEntity> getMyPaidPayments(Long userId) {
        return paymentRepository.findByOwnerAndStatus(userId, PaymentStatusEnum.SUCCESSFUL.name());
    }
}
