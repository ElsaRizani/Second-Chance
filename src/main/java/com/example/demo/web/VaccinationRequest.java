package com.example.demo.web;

import java.time.LocalDateTime;

public record VaccinationRequest(Long dogID, String vaccineName, int dose, LocalDateTime lastDoseDate) {
        
}