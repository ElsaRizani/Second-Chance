package com.example.demo.application;

import com.example.demo.domain.Payment;
import com.example.demo.domain.PaymentStatusEnum;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.DonationRepository;
import com.example.demo.infrastructure.PaymentEntity;
import com.example.demo.infrastructure.PaymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final DonationRepository donationRepository;
    private final DonationService donationService;

    public PaymentService(PaymentRepository paymentRepository,
                          DonationRepository donationRepository,
                          DonationService donationService) {
        this.paymentRepository = paymentRepository;
        this.donationRepository = donationRepository;
        this.donationService = donationService;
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