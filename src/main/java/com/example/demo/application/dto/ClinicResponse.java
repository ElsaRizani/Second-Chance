package com.example.demo.application.dto;

public record ClinicResponse(
    Long id,
    String name,
    int capacity,
    int numberOfDogs,
    String address,
    String contact
) {}

/*  DTO (Data Trasnfer Object) perdoret per te trasnferuar te dhena neper layers te ndryshem te projektit
    DTO definon se cilat te dhena deshirojna me i dergu ne front */