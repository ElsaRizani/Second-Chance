package com.example.demo.web;

import java.math.BigDecimal;

public record SponsorshipCheckoutRequest(
        Long dogId,
        BigDecimal monthlyAmount,
        BigDecimal confirmAmount
) {}
