package com.example.demo.web;

import com.example.demo.infrastructure.DogSponsorshipEntity;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SponsorshipResponse(
        Long id,
        String sponsorName,
        Long dogId,
        String dogName,
        BigDecimal monthlyAmount,
        String currency,
        String status,
        LocalDate startDate
) {
    public static SponsorshipResponse from(DogSponsorshipEntity s) {
        return new SponsorshipResponse(
                s.getId(),
                s.getCitizen().getUserid().getFullName(),
                s.getDog().getId(),
                s.getDog().getName(),
                s.getMonthlyAmount(),
                s.getCurrency(),
                s.getStatus(),
                s.getStartDate());
    }
}
