package com.example.demo.web;

import com.example.demo.infrastructure.CitizenProfileEntity;
import com.example.demo.infrastructure.DogSponsorshipEntity;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.PaymentEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// te dhenat e fatures per qytetarin (vetem pagesat e kryera)
public record InvoiceResponse(
        Long paymentId,
        String number,
        String description,
        String payerName,
        String payerEmail,
        BigDecimal amount,
        String currency,
        String paymentMethod,
        LocalDateTime paymentDate,
        String transactionId
) {
    public static InvoiceResponse from(PaymentEntity payment) {
        DonationEntity donation = payment.getDonation();
        DogSponsorshipEntity sponsorship = payment.getDogSponsorship();

        String description;
        BigDecimal amount;
        String currency;
        CitizenProfileEntity citizen;

        if (donation != null) {
            description = "Donacion për strehimoren Second Chance";
            amount = donation.getAmount();
            currency = donation.getCurrency();
            citizen = donation.getCitizen();
        } else {
            description = "Sponsorizimi mujor i " + sponsorship.getDog().getName();
            amount = sponsorship.getMonthlyAmount();
            currency = sponsorship.getCurrency();
            citizen = sponsorship.getCitizen();
        }

        // numri i fatures: SC-viti-id me 5 shifra, p.sh. SC-2026-00031
        int year = payment.getPaymentDate() != null ? payment.getPaymentDate().getYear() : 0;
        String number = String.format("SC-%d-%05d", year, payment.getId());

        return new InvoiceResponse(payment.getId(), number, description,
                citizen.getUserid().getFullName(), citizen.getUserid().getEmail(),
                amount, currency, payment.getPaymentMethod(), payment.getPaymentDate(),
                payment.getTransactionId());
    }
}
