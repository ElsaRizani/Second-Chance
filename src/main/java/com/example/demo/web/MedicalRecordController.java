package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import com.example.demo.application.dto.MedicalRecordResponse;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/medical-records")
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

    //metoda GET per shfaqjen e te dhenave nga databaza
    @GetMapping
    public List<MedicalRecordResponse> getAllMedicalRecords() {
        return veterinaryService.getAllMedicalRecords();
    }
}