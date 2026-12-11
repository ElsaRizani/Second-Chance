package com.example.demo.web;

import com.example.demo.application.AccessControlService;
import com.example.demo.application.DogSponsorshipService;
import com.example.demo.application.PaymentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sponsorships")
public class DogSponsorshipController {

    private final DogSponsorshipService sponsorshipService;
    private final PaymentService paymentService;
    private final AccessControlService accessControl;

    public DogSponsorshipController(DogSponsorshipService sponsorshipService,
                                    PaymentService paymentService,
                                    AccessControlService accessControl) {
        this.sponsorshipService = sponsorshipService;
        this.paymentService = paymentService;
        this.accessControl = accessControl;
    }

    // kthen linkun e Stripe ku qytetari paguan muajin e pare
    @PostMapping("/checkout")
    public ResponseEntity<SponsorshipCheckoutResponse> startCheckout(
            Authentication authentication,
            @RequestBody SponsorshipCheckoutRequest request) {
        Long userId = accessControl.currentUserId(authentication);
        var result = paymentService.startSponsorshipCheckout(
                userId, request.dogId(), request.monthlyAmount(), request.confirmAmount());
        return ResponseEntity.status(HttpStatus.CREATED).body(
                new SponsorshipCheckoutResponse(SponsorshipResponse.from(result.sponsorship()), result.checkoutUrl()));
    }

    @GetMapping("/my")
    public List<SponsorshipResponse> getMine(Authentication authentication) {
        Long userId = accessControl.currentUserId(authentication);
        return sponsorshipService.getMySponsorships(userId).stream().map(SponsorshipResponse::from).toList();
    }

    @PatchMapping("/{id}/pause")
    public SponsorshipResponse pause(Authentication authentication, @PathVariable Long id) {
        return SponsorshipResponse.from(sponsorshipService.pauseSponsorship(accessControl.currentUserId(authentication), id));
    }

    @PatchMapping("/{id}/resume")
    public SponsorshipResponse resume(Authentication authentication, @PathVariable Long id) {
        return SponsorshipResponse.from(sponsorshipService.resumeSponsorship(accessControl.currentUserId(authentication), id));
    }

    @PatchMapping("/{id}/cancel")
    public SponsorshipResponse cancel(Authentication authentication, @PathVariable Long id) {
        return SponsorshipResponse.from(sponsorshipService.cancelSponsorship(accessControl.currentUserId(authentication), id));
    }

    @PreAuthorize("hasAnyRole('ADMIN','STAFF')")
    @GetMapping
    public List<SponsorshipResponse> getAll() {
        return sponsorshipService.getAllSponsorships().stream().map(SponsorshipResponse::from).toList();
    }
}
