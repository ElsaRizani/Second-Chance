package com.example.demo.web;

import com.example.demo.application.AdoptionContractPdfService;
import com.example.demo.application.AdoptionService;
import com.example.demo.application.dto.AdoptionApplicationResponse;
import com.example.demo.application.dto.AdoptionContractRequest;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/adoptions")
public class AdoptionController {

    private final AdoptionService adoptionService;
    private final AdoptionContractPdfService adoptionContractPdfService;

    public AdoptionController(
            AdoptionService adoptionService,
            AdoptionContractPdfService adoptionContractPdfService) {
        this.adoptionService = adoptionService;
        this.adoptionContractPdfService = adoptionContractPdfService;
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
        return "Aplikimi me ID " + request.applicationId() + " u aprovua! Tani mund të krijohet kontrata.";
    }

    @PostMapping("/contract")
    public String createContract(@RequestBody AdoptionContractRequest request) {
        adoptionService.createContractForApplication(
                request.applicationId(),
                request.feePaid(),
                request.contractDate(),
                request.notes());
        return "Kontrata për aplikimin me ID " + request.applicationId() + " u krijua dhe qeni u shënua si i adoptuar!";
    }

    @PostMapping("/{applicationId}/reject")
    public String rejectApplication(@PathVariable Long applicationId) {
        adoptionService.rejectApplication(applicationId);
        return "Aplikimi me ID " + applicationId + " u refuzua.";
    }

    @GetMapping("/applications")
    public List<AdoptionApplicationResponse> getAllApplications(
            @RequestHeader(value = "X-User-Id", required = false) Long currentUserId) {
        return adoptionService.getApplicationsForViewer(currentUserId);
    }

    @GetMapping("/my-applications")
    public List<AdoptionApplicationResponse> getMyApplications(
            @RequestHeader("X-User-Id") Long currentUserId) {
        return adoptionService.getApplicationsForUser(currentUserId);
    }

    @GetMapping("/{applicationId}/contract/pdf")
    public ResponseEntity<byte[]> downloadContractPdf(@PathVariable Long applicationId) {
        byte[] pdfBytes = adoptionContractPdfService.generateContractPdf(applicationId);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData(
                "attachment",
                "kontrata-adoptimit-" + applicationId + ".pdf");
        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}