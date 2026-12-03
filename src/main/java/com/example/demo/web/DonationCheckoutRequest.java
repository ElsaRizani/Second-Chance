package com.example.demo.web;

import java.math.BigDecimal;

public record DonationCheckoutRequest(
        BigDecimal amount,
        BigDecimal confirmAmount
) {}
