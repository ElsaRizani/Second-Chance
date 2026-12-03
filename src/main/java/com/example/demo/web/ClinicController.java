package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import com.example.demo.application.dto.ClinicResponse;
import com.example.demo.infrastructure.ClinicEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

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

    //metoda GET per shfaqjen e te dhenave nga databaza
    @GetMapping
    public List<ClinicResponse> getAllClinics() {
        return veterinaryService.getAllClinics();
    }
}