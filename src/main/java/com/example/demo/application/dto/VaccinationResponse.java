package com.example.demo.application.dto;

import java.time.LocalDateTime;

public record VaccinationResponse(
    Long id,
    String dogName,
    String vaccineName,
    int dose,
    LocalDateTime lastDoseDate,
    LocalDateTime nextDoseDate
) {}

/*  DTO (Data Trasnfer Object) perdoret per te trasnferuar te dhena neper layers te ndryshem te projektit
    DTO definon se cilat te dhena deshirojna me i dergu ne front */