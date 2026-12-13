package com.example.demo.web;

public record SponsorshipCheckoutResponse(
        SponsorshipResponse sponsorship,
        String clientSecret
) {}
