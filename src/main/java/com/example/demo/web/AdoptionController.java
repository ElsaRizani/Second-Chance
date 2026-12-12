package com.example.demo.web;

import com.example.demo.application.AdoptionService;
import com.example.demo.application.dto.AdoptionApplicationResponse;
import com.example.demo.infrastructure.AdoptionApplicationEntity;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/adoptions")
public class AdoptionController {

    private final AdoptionService adoptionService;

    public AdoptionController(AdoptionService adoptionService) {
        this.adoptionService = adoptionService;
    }

    @PostMapping("/apply")
    public String submitApplication(@RequestBody AdoptionApplicationRequest request) {
        adoptionService.submitApplication(
                request.dogId(),
                request.citizenId(),
                request.reason(),
                request.hasYard(),
                request.hasOtherPets());
        return "Aplikimi per adoptim u dergua me sukses!";
    }

    @PostMapping("/approve")
    public String approveApplication(@RequestBody AdoptionApproveRequest request) {
        adoptionService.approveApplication(request.applicationId(), request.feePaid());
        return "Aplikimi me ID " + request.applicationId() + " u aprovua! Kontrata u krijua dhe qeni u adoptua.";
    }

    @PostMapping("/{applicationId}/reject")
    public String rejectApplication(@PathVariable Long applicationId) {
        adoptionService.rejectApplication(applicationId);
        return "Aplikimi me ID " + applicationId + " u refuzua.";
    }

    @GetMapping("/applications")
    public List<AdoptionApplicationResponse> getAllApplications() {
        return adoptionService.getAllApplicationsForFrontend();
    }
}
