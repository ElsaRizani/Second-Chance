package com.example.demo.web;

import com.example.demo.infrastructure.DonationEntity;

import java.math.BigDecimal;
import java.time.LocalDate;

// Kthejme vetem keto fusha, jo gjithe entitetin (qe permban edhe te dhenat e qytetarit)
public record DonationResponse(
        Long id,
        BigDecimal amount,
        String currency,
        String status,
        LocalDate donationDate
) {
    public static DonationResponse from(DonationEntity donation) {
        return new DonationResponse(
                donation.getId(),
                donation.getAmount(),
                donation.getCurrency(),
                donation.getStatus(),
                donation.getDonationDate());
    }
}
