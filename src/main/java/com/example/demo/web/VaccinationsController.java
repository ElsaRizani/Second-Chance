package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import com.example.demo.application.dto.VaccinationResponse;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/vaccinations")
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

    //metoda GET per shfaqjen e te dhenave nga databaza
    @GetMapping
    public List<VaccinationResponse> getAllVaccinations() {
        return veterinaryService.getAllVaccinations();
    }
}