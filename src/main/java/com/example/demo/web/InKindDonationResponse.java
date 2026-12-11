package com.example.demo.web;

import com.example.demo.infrastructure.InKindDonationEntity;

import java.time.LocalDate;

public record InKindDonationResponse(
        Long id,
        String donorName,
        Long dogId,
        String dogName,
        String itemName,
        Integer quantity,
        String unit,
        String status,
        LocalDate donatedDate
) {
    public static InKindDonationResponse from(InKindDonationEntity donation) {
        // donacionet e vjetra mund te jene pa qen
        var dog = donation.getDog();
        return new InKindDonationResponse(
                donation.getId(),
                donation.getCitizen().getUserid().getFullName(),
                dog != null ? dog.getId() : null,
                dog != null ? dog.getName() : null,
                donation.getItemName(),
                donation.getQuantity(),
                donation.getUnit(),
                donation.getStatus(),
                donation.getDonatedDate());
    }
}
