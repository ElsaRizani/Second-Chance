package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/clinics")
public class ClinicController {
    private final VeterinaryService veterinaryService;

    public ClinicController(VeterinaryService veterinaryService) {
        this.veterinaryService = veterinaryService;
    }

    @PostMapping("/register")
    public String registerClinic(@RequestBody ClinicRequest request) {
        Long clinicID = veterinaryService.registerClinic(request.staffID(), request.name(), request.capacity(), request.address(), request.contact());
        return "Klinika u regjistrua me sukses! ID: " + clinicID;
    }
}