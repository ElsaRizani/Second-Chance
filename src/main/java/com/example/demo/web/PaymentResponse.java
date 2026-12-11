package com.example.demo.web;

import com.example.demo.infrastructure.DogSponsorshipEntity;
import com.example.demo.infrastructure.DonationEntity;
import com.example.demo.infrastructure.PaymentEntity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// per stafin, type = DONATION ose SPONSORSHIP
public record PaymentResponse(
        Long id,
        String type,
        Long referenceId,
        String payerName,
        BigDecimal amount,
        String status,
        String paymentMethod,
        LocalDateTime paymentDate
) {
    public static PaymentResponse from(PaymentEntity payment) {
        DonationEntity donation = payment.getDonation();
        DogSponsorshipEntity sponsorship = payment.getDogSponsorship();

        if (donation != null) {
            return new PaymentResponse(payment.getId(), "DONATION", donation.getId(),
                    donation.getCitizen().getUserid().getFullName(), donation.getAmount(),
                    payment.getStatus(), payment.getPaymentMethod(), payment.getPaymentDate());
        }
        if (sponsorship != null) {
            return new PaymentResponse(payment.getId(), "SPONSORSHIP", sponsorship.getId(),
                    sponsorship.getCitizen().getUserid().getFullName(), sponsorship.getMonthlyAmount(),
                    payment.getStatus(), payment.getPaymentMethod(), payment.getPaymentDate());
        }
        return new PaymentResponse(payment.getId(), null, null, null, null,
                payment.getStatus(), payment.getPaymentMethod(), payment.getPaymentDate());
    }
}
