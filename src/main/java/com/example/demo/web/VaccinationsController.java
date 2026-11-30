package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/vaccinations")
public class VaccinationsController {
    private final VeterinaryService veterinaryService;

    public VaccinationsController(VeterinaryService veterinaryService) {
        this.veterinaryService = veterinaryService;
    }

    @PostMapping("/register")
    public String registerVaccination(@RequestBody VaccinationRequest request) {
        Long vaccinationID = veterinaryService.registerVaccination(request.dogID(), request.vaccineName(), request.dose(), request.lastDoseDate());

        return "Vaksinimi u regjistrua me sukses! ID: " + vaccinationID;
    }
}