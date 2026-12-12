package com.example.demo.web;

public record AdoptionApplicationRequest(
        Long dogId,
        Long citizenId,
        String reason,
        Boolean hasYard,
        Boolean hasOtherPets) {
}