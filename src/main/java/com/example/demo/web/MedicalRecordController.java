package com.example.demo.web;

import com.example.demo.application.VeterinaryService;
import com.example.demo.application.dto.MedicalRecordResponse;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
        Long recordID = veterinaryService.createMedicalRecord(request.dogID(), request.appointmentID(), request.vetID(), request.diagnosis());
        return "Raporti mjekesor u krijua me sukses! ID: " + recordID;
    }

    @PostMapping("/examine-surrender/{surrenderId}")
    public ResponseEntity<Long> examineSurrender(@PathVariable Long surrenderId, @RequestBody SurrenderExaminationRequest request) {
        Long recordId = veterinaryService.examineSurrender(surrenderId, request.vetID(), request.appointmentID(), request.diagnosis());

        return ResponseEntity.status(HttpStatus.CREATED).body(recordId);
    }

    //metoda GET per shfaqjen e te dhenave nga databaza
    @GetMapping
    public List<MedicalRecordResponse> getAllMedicalRecords() {
        return veterinaryService.getAllMedicalRecords();
    }
}