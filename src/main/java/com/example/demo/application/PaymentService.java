package com.example.demo.application;

import com.example.demo.domain.DonationStatusEnum;
import com.example.demo.domain.Payment;
import com.example.demo.domain.PaymentStatusEnum;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.DonationRepository;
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

@Service
public class PaymentService {

    private static final Logger log = LoggerFactory.getLogger(PaymentService.class);
    private static final String STRIPE_PAYMENT_METHOD = "STRIPE_CHECKOUT";

    public record CheckoutResult(DonationEntity donation, String checkoutUrl) {}

    private final PaymentRepository paymentRepository;
    private final DonationRepository donationRepository;
    private final DonationService donationService;
    private final StripeGateway stripeGateway;

    public PaymentService(PaymentRepository paymentRepository,
                          DonationRepository donationRepository,
                          DonationService donationService,
                          StripeGateway stripeGateway) {
        this.paymentRepository = paymentRepository;
        this.donationRepository = donationRepository;
        this.donationService = donationService;
        this.stripeGateway = stripeGateway;
    }

    // Workflow 0: Fillimi i donacionit me Stripe Checkout
    @Transactional
    public CheckoutResult startDonationCheckout(Long userId, BigDecimal amount, BigDecimal confirmAmount) {
        DonationEntity donation = donationService.createDonation(userId, amount, confirmAmount);

        long amountCents = donation.getAmount().movePointRight(2).longValueExact();
        String email = donation.getCitizen().getUserid().getEmail();
        Session session = stripeGateway.createDonationCheckout(donation.getId(), amountCents, email);

        // transactionId = ID e sesionit ne Stripe
        createPayment(donation.getId(), session.getId(), STRIPE_PAYMENT_METHOD);

        return new CheckoutResult(donation, session.getUrl());
    }

    // Workflow 1: Regjistrimi i nje pagese per nje donacion ekzistues
    @Transactional
    public PaymentEntity createPayment(Long donationId, String transactionId, String paymentMethod) {
        if (transactionId == null || transactionId.isBlank()) {
            throw new IllegalArgumentException("Transaction ID nuk mund te jete bosh.");
        }
        if (paymentMethod == null || paymentMethod.isBlank()) {
            throw new IllegalArgumentException("Metoda e pageses nuk mund te jete bosh.");
        }

        DonationEntity donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new IllegalArgumentException("Donacioni nuk u gjet."));

        Payment domainPayment = new Payment(null, donationId, transactionId, paymentMethod);

        PaymentEntity entity = new PaymentEntity();
        entity.setDonation(donation);
        entity.setTransactionId(domainPayment.getTransactionId());
        entity.setPaymentMethod(domainPayment.getPaymentMethod());
        entity.setStatus(PaymentStatusEnum.PENDING.name());
        entity.setPaymentDate(domainPayment.getPaymentDate());

        return paymentRepository.save(entity);
    }

    // Workflow 2: Konfirmimi i pageses -shenon pagesen SUCCESSFUL dhe kalon donacionin në COMPLETED
    @Transactional
    public PaymentEntity confirmPayment(Long paymentId) {
        PaymentEntity payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Pagesa nuk u gjet."));

        if (!PaymentStatusEnum.PENDING.name().equals(payment.getStatus())) {
            throw new IllegalStateException(
                    "Pagesa nuk mund te konfirmohet. Statusi aktual eshte: " + payment.getStatus()
            );
        }

        payment.setStatus(PaymentStatusEnum.SUCCESSFUL.name());
        PaymentEntity savedPayment = paymentRepository.save(payment);

        if (payment.getDonation() != null) {
            donationService.completeDonationAfterPayment(payment.getDonation().getId());
        }

        return savedPayment;
    }

    // Workflow 3: Deshtimi i pageses
    @Transactional
    public PaymentEntity failPayment(Long paymentId) {
        PaymentEntity payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new IllegalArgumentException("Pagesa nuk u gjet."));

        if (!PaymentStatusEnum.PENDING.name().equals(payment.getStatus())) {
            throw new IllegalStateException(
                    "Pagesa nuk mund te shenohet si e deshtuar. Statusi aktual eshte: " + payment.getStatus()
            );
        }

        payment.setStatus(PaymentStatusEnum.FAILED.name());
        return paymentRepository.save(payment);
    }

    // Workflow 4: Webhook nga Stripe - e vetmja menyre qe nje donacion behet COMPLETED.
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

        DonationEntity donation = payment.getDonation();
        warnIfAmountDiffers(donation, session);

        if (DonationStatusEnum.PENDING.name().equals(donation.getStatus())) {
            donationService.completeDonationAfterPayment(donation.getId());
        } else {
            log.warn("Pagesa {} u krye, por donacioni {} ka statusin {}.",
                    sessionId, donation.getId(), donation.getStatus());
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

        DonationEntity donation = payment.getDonation();
        if (DonationStatusEnum.PENDING.name().equals(donation.getStatus())) {
            donationService.failDonationAfterPayment(donation.getId());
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
    private void warnIfAmountDiffers(DonationEntity donation, Session session) {
        long expectedCents = donation.getAmount().movePointRight(2).longValueExact();
        Long paidCents = session.getAmountTotal();
        boolean sameCurrency = StripeGateway.CURRENCY.equalsIgnoreCase(session.getCurrency());
        if (paidCents == null || paidCents != expectedCents || !sameCurrency) {
            log.warn("Shuma nuk perputhet per donacionin {}: pritej {} cent EUR, u pagua {} cent {}.",
                    donation.getId(), expectedCents, paidCents, session.getCurrency());
        }
    }

    public List<PaymentEntity> getAllPayments() {
        return paymentRepository.findAll();
    }
}