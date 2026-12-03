package com.example.demo.application.dto;

public record MedicalRecordResponse(
    Long id,
    String dogName,
    String veterinarianName,
    String vaccineName,
    String diagnosis
) {}

/*  DTO (Data Trasnfer Object) perdoret per te trasnferuar te dhena neper layers te ndryshem te projektit
    DTO definon se cilat te dhena deshirojna me i dergu ne front */