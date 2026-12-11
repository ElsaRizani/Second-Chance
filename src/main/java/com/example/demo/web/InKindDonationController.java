package com.example.demo.web;

import com.example.demo.application.AccessControlService;
import com.example.demo.application.InKindDonationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/in-kind-donations")
public class InKindDonationController {

    private final InKindDonationService inKindDonationService;
    private final AccessControlService accessControl;

    public InKindDonationController(InKindDonationService inKindDonationService,
                                    AccessControlService accessControl) {
        this.inKindDonationService = inKindDonationService;
        this.accessControl = accessControl;
    }

    @PostMapping
    public ResponseEntity<InKindDonationResponse> submit(
            Authentication authentication,
            @RequestBody InKindDonationRequest request) {
        Long userId = accessControl.currentUserId(authentication);
        var donation = inKindDonationService.submitInKindDonation(
                userId, request.dogId(), request.itemName(), request.quantity(), request.unit());
        return ResponseEntity.status(HttpStatus.CREATED).body(InKindDonationResponse.from(donation));
    }

    @GetMapping("/my")
    public List<InKindDonationResponse> getMine(Authentication authentication) {
        Long userId = accessControl.currentUserId(authentication);
        return inKindDonationService.getMyInKindDonations(userId).stream()
                .map(InKindDonationResponse::from)
                .toList();
    }

    @PatchMapping("/{id}/cancel")
    public InKindDonationResponse cancel(Authentication authentication, @PathVariable Long id) {
        Long userId = accessControl.currentUserId(authentication);
        return InKindDonationResponse.from(inKindDonationService.cancelInKindDonation(userId, id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    @GetMapping
    public List<InKindDonationResponse> getAll() {
        return inKindDonationService.getAllInKindDonations().stream()
                .map(InKindDonationResponse::from)
                .toList();
    }

    // stafi e shenon kur i merr sendet
    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    @PatchMapping("/{id}/received")
    public InKindDonationResponse markReceived(@PathVariable Long id) {
        return InKindDonationResponse.from(inKindDonationService.markAsReceived(id));
    }
}
