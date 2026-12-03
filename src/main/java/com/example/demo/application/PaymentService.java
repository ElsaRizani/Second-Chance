package com.example.demo.application;

import com.example.demo.domain.Payment;
import com.example.demo.domain.PaymentStatusEnum;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.DonationRepository;
import com.example.demo.infrastructure.PaymentEntity;
import com.example.demo.infrastructure.PaymentRepository;
import com.example.demo.infrastructure.StripeGateway;
import com.stripe.model.checkout.Session;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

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

    public List<PaymentEntity> getAllPayments() {
        return paymentRepository.findAll();
    }
}