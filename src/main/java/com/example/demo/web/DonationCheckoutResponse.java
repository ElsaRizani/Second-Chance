package com.example.demo.web;

import java.math.BigDecimal;

public record DonationCheckoutResponse(
        Long donationId,
        BigDecimal amount,
        String currency,
        String status,
        String clientSecret
) {}
