package com.example.demo.web;

public record InKindDonationRequest(
        Long dogId,
        String itemName,
        Integer quantity,
        String unit
) {}
