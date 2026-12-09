package com.example.demo.web;

import com.example.demo.infrastructure.DonationEntity;

import java.math.BigDecimal;
import java.time.LocalDate;

// Per stafin: plus emri i donatorit
public record StaffDonationResponse(
        Long id,
        String donorName,
        BigDecimal amount,
        String currency,
        String status,
        LocalDate donationDate
) {
    public static StaffDonationResponse from(DonationEntity donation) {
        return new StaffDonationResponse(
                donation.getId(),
                donation.getCitizen().getUserid().getFullName(),
                donation.getAmount(),
                donation.getCurrency(),
                donation.getStatus(),
                donation.getDonationDate());
    }
}
