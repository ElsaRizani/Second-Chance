package com.example.demo.application.dto;

import java.time.LocalDate;

public record AdoptionContractRequest(
        Long applicationId,
        boolean feePaid,
        LocalDate contractDate,
        String notes
) {}