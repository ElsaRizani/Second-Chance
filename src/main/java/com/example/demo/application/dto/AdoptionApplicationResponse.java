package com.example.demo.application.dto;

public record AdoptionApplicationResponse(
                Long id,
                String applicationDate,
                String status,
                Long citizenId,
                String citizenName,
                Long dogId,
                String dogName,
                Long shelterId,
                String shelterName,
                String reason,
                Boolean hasYard,
                Boolean hasOtherPets) {
}