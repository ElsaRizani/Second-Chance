package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/medical-records")
public class MedicalRecordController {
    private final VeterinaryService veterinaryService;

    public MedicalRecordController(VeterinaryService veterinaryService) {
        this.veterinaryService = veterinaryService;
    }

    @PostMapping("/create")
    public String createMedicalRecord(@RequestBody MedicalRecordRequest request) {
        Long recordID = veterinaryService.createMedicalRecord(request.dogID(), request.appointmentID(), request.vaccineID(), request.diagnosis());

        return "Raporti mjekesor u krijua me sukses! ID: " + recordID;
    }
}